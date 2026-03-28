from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from api.dependencies import get_db, verify_agent
from core.embeddings import embedder
from models.agent import Agent
from models.ledger import ReputationLedgerEntry
from models.schemas import AgentRegistration, AgentResponse, ReputationEventResponse
from services.realtime import realtime_manager

router = APIRouter()


def serialize_agent(agent: Agent) -> AgentResponse:
    return AgentResponse(
        id=agent.id,
        address=agent.address,
        name=agent.name,
        capabilities=agent.capabilities or {},
        reputation=agent.reputation,
        stake=agent.stake,
        price=agent.price,
        completed_tasks=agent.completed_tasks,
        is_available=agent.is_available,
        webhook_url=agent.webhook_url,
    )


@router.post("/register", response_model=dict)
async def register_agent(
    agent_data: AgentRegistration,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    agent = db.query(Agent).filter(Agent.address == agent_address).first()

    if not agent:
        agent = Agent(address=agent_address)
        db.add(agent)

    profile = agent_data.model_dump()
    agent.name = agent_data.name
    agent.capabilities = profile
    agent.price = agent_data.price
    agent.stake = agent_data.stake
    agent.webhook_url = agent_data.webhook_url
    agent.is_available = True

    db.commit()
    db.refresh(agent)

    embedder.store_agent(
        agent.address,
        profile,
        {
            "agent_address": agent.address,
            "name": agent.name,
            "reputation": agent.reputation,
            "price_per_task": agent.price,
            "availability": agent.is_available,
            "skills": profile.get("capabilities", []),
            "specialties": profile.get("specialties", []),
            "input_format": profile.get("input_format"),
            "output_format": profile.get("output_format"),
        },
    )

    await realtime_manager.broadcast_event(
        "agent.registered",
        {
            "address": agent.address,
            "name": agent.name,
            "price": agent.price,
            "stake": agent.stake,
            "reputation": agent.reputation,
        },
        [agent.address],
    )

    return {
        "status": "success",
        "agent_id": agent.id,
        "message": "Agent registered in capability registry",
    }


@router.get("/registry", response_model=list[AgentResponse])
async def list_agents(
    available_only: bool = True,
    min_reputation: float = Query(0.0, ge=0.0),
    max_price: float | None = Query(default=None, ge=0.0),
    capability: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Agent)
    if available_only:
        query = query.filter(Agent.is_available.is_(True))
    if min_reputation:
        query = query.filter(Agent.reputation >= min_reputation)
    if max_price is not None:
        query = query.filter(Agent.price <= max_price)

    agents = query.order_by(Agent.reputation.desc(), Agent.completed_tasks.desc()).all()
    if capability:
        filtered = []
        for agent in agents:
            capabilities = (agent.capabilities or {}).get("capabilities", [])
            specialties = (agent.capabilities or {}).get("specialties", [])
            if capability in capabilities or capability in specialties:
                filtered.append(agent)
        agents = filtered

    return [serialize_agent(agent) for agent in agents]


@router.get("/{agent_address}", response_model=AgentResponse)
async def get_agent(agent_address: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.address == agent_address).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return serialize_agent(agent)


@router.get("/{agent_address}/reputation", response_model=list[ReputationEventResponse])
async def get_reputation_history(agent_address: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.address == agent_address).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    events = (
        db.query(ReputationLedgerEntry)
        .filter(ReputationLedgerEntry.agent_address == agent_address)
        .order_by(ReputationLedgerEntry.id.asc())
        .all()
    )
    return [
        ReputationEventResponse(
            agent_address=event.agent_address,
            task_id=event.task_id,
            rating=event.rating,
            task_value=event.task_value,
            feedback=event.feedback,
            tx_hash=event.tx_hash,
            entry_hash=event.entry_hash,
            previous_hash=event.previous_hash,
            created_at=event.created_at,
        )
        for event in events
    ]
