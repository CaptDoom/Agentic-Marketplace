import datetime
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from api.dependencies import get_db, verify_agent
from core.embeddings import embedder
from models.agent import Agent
from models.ledger import EscrowLedgerEntry
from models.schemas import (
    EscrowResponse,
    TaskApproval,
    TaskCreate,
    TaskDispute,
    TaskNegotiation,
    TaskResolution,
    TaskResponse,
    TaskStart,
    TaskSubmission,
)
from models.task import Task, TaskState
from services.blockchain import blockchain_service
from services.ledger import ledger_service
from services.negotiation import NegotiationService
from services.realtime import realtime_manager

router = APIRouter()
negotiation_svc = NegotiationService()


async def broadcast_task_update(task: Task, event_type: str):
    await realtime_manager.broadcast_event(
        event_type,
        {
            "taskId": task.id,
            "status": task.status.value if hasattr(task.status, "value") else task.status,
            "requester": task.requester_address,
            "worker": task.worker_address,
            "budget": task.budget,
            "escrowAddress": task.escrow_address,
            "settlementTxHash": task.settlement_tx_hash,
        },
        [task.requester_address, task.worker_address],
    )


def serialize_task(task: Task) -> TaskResponse:
    status = task.status.value if hasattr(task.status, "value") else task.status
    return TaskResponse(
        id=task.id,
        description=task.description,
        budget=task.budget,
        requester_address=task.requester_address,
        worker_address=task.worker_address,
        status=status,
        required_capabilities=task.required_capabilities or [],
        evaluation_criteria=task.evaluation_criteria or [],
        negotiation_history=task.negotiation_history or [],
        input_data=task.input_data,
        output_data=task.output_data,
        deliverable_uri=task.deliverable_uri,
        escrow_address=task.escrow_address,
        escrow_tx_hash=task.escrow_tx_hash,
        settlement_tx_hash=task.settlement_tx_hash,
        resolution_notes=task.resolution_notes,
        created_at=task.created_at,
        escrow_funded_at=task.escrow_funded_at,
        completed_at=task.completed_at,
        verified_at=task.verified_at,
    )


def get_task_or_404(db: Session, task_id: str) -> Task:
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


def append_history(task: Task, *, actor: str, action: str, details: Optional[dict] = None):
    history = list(task.negotiation_history or [])
    history.append(
        {
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "actor": actor,
            "action": action,
            "details": details or {},
        }
    )
    task.negotiation_history = history


def ensure_worker(task: Task, agent_address: str):
    if task.worker_address != agent_address:
        raise HTTPException(status_code=403, detail="Only the assigned worker can perform this action")


def ensure_requester(task: Task, agent_address: str):
    if task.requester_address != agent_address:
        raise HTTPException(status_code=403, detail="Only the requester can perform this action")


def select_worker(task_data: TaskCreate, requester_address: str, db: Session) -> Agent:
    query = " ".join(
        [task_data.description] + task_data.required_capabilities + task_data.evaluation_criteria
    )
    max_price = task_data.max_price if task_data.max_price is not None else task_data.budget
    matches = embedder.search(
        query=query,
        top_k=5,
        min_reputation=task_data.min_reputation,
        max_price=max_price,
    )
    for match in matches:
        address = match.payload.get("agent_address")
        if not address or address == requester_address:
            continue
        agent = db.query(Agent).filter(Agent.address == address, Agent.is_available.is_(True)).first()
        if agent:
            return agent
    raise HTTPException(status_code=404, detail="No suitable worker found for the task requirements")


def update_reputation(agent: Agent, rating: float):
    completed = agent.completed_tasks or 0
    if completed <= 0:
        agent.reputation = float(rating)
    else:
        agent.reputation = ((agent.reputation * completed) + float(rating)) / (completed + 1)
    agent.completed_tasks = completed + 1


@router.post("/create", response_model=TaskResponse)
async def create_task(
    task_data: TaskCreate,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    worker = None
    if task_data.worker:
        worker = db.query(Agent).filter(Agent.address == task_data.worker).first()
        if not worker:
            raise HTTPException(status_code=404, detail="Worker agent not found")
    else:
        worker = select_worker(task_data, agent_address, db)

    if worker.address == agent_address:
        raise HTTPException(status_code=400, detail="Requester and worker must be different agents")

    if not worker.is_available:
        raise HTTPException(status_code=400, detail="Selected worker is unavailable")

    if worker.price and worker.price > task_data.budget:
        raise HTTPException(status_code=400, detail="Worker price exceeds task budget")

    new_task = Task(
        id=str(uuid.uuid4()),
        description=task_data.description,
        budget=task_data.budget,
        deadline=task_data.deadline,
        requester_address=agent_address,
        worker_address=worker.address,
        status=TaskState.PROPOSAL,
        required_capabilities=task_data.required_capabilities,
        evaluation_criteria=task_data.evaluation_criteria,
        negotiation_history=[],
        input_data=task_data.input_data,
        created_at=datetime.datetime.utcnow(),
    )
    append_history(
        new_task,
        actor=agent_address,
        action="proposal_created",
        details={
            "worker": worker.address,
            "budget": task_data.budget,
            "required_capabilities": task_data.required_capabilities,
        },
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    if worker.webhook_url:
        await negotiation_svc.propose_task(new_task, worker)

    await broadcast_task_update(new_task, "task.proposed")
    return serialize_task(new_task)


@router.get("", response_model=list[TaskResponse])
async def list_tasks(
    party: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Task)
    if party:
        query = query.filter((Task.requester_address == party) | (Task.worker_address == party))
    if status:
        try:
            query = query.filter(Task.status == TaskState(status))
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="Invalid task status") from exc
    tasks = query.order_by(Task.created_at.desc()).all()
    return [serialize_task(task) for task in tasks]


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(task_id: str, db: Session = Depends(get_db)):
    return serialize_task(get_task_or_404(db, task_id))


@router.post("/{task_id}/accept", response_model=TaskResponse)
async def accept_or_counter_task(
    task_id: str,
    negotiation: TaskNegotiation,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    task = get_task_or_404(db, task_id)
    ensure_worker(task, agent_address)

    if task.status not in {TaskState.PROPOSAL, TaskState.NEGOTIATING}:
        raise HTTPException(status_code=400, detail="Task is not open for negotiation")

    if not negotiation.accepted:
        task.status = TaskState.CANCELLED
        task.resolution_notes = negotiation.notes or "Worker declined proposal"
        append_history(task, actor=agent_address, action="proposal_declined", details={"notes": negotiation.notes})
    elif negotiation.counter_budget is not None and negotiation.counter_budget != task.budget:
        task.status = TaskState.NEGOTIATING
        task.budget = negotiation.counter_budget
        append_history(
            task,
            actor=agent_address,
            action="counter_offer",
            details={"counter_budget": negotiation.counter_budget, "notes": negotiation.notes},
        )
    else:
        task.status = TaskState.ASSIGNED
        append_history(task, actor=agent_address, action="proposal_accepted", details={"notes": negotiation.notes})

    db.commit()
    db.refresh(task)
    await broadcast_task_update(task, "task.negotiated")
    return serialize_task(task)


@router.post("/{task_id}/fund", response_model=EscrowResponse)
async def fund_task_escrow(
    task_id: str,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    task = get_task_or_404(db, task_id)
    ensure_requester(task, agent_address)

    if task.status not in {TaskState.ASSIGNED, TaskState.NEGOTIATING, TaskState.PROPOSAL}:
        raise HTTPException(status_code=400, detail="Task cannot be funded in its current state")

    if not task.worker_address:
        raise HTTPException(status_code=400, detail="Task is missing a worker")

    escrow = blockchain_service.create_escrow(
        task_id=task.id,
        requester=task.requester_address,
        worker=task.worker_address,
        budget=task.budget,
    )
    task.status = TaskState.ESCROW_CREATED
    task.escrow_address = escrow["escrow_address"]
    task.escrow_tx_hash = escrow["tx_hash"]
    task.escrow_funded_at = datetime.datetime.utcnow()
    append_history(task, actor=agent_address, action="escrow_funded", details={"tx_hash": escrow["tx_hash"]})

    ledger_service.record_escrow_event(
        db,
        task_id=task.id,
        status=escrow["status"],
        payload=escrow["payload"],
        escrow_address=escrow["escrow_address"],
        tx_hash=escrow["tx_hash"],
    )
    db.commit()
    await broadcast_task_update(task, "task.funded")
    return EscrowResponse(
        task_id=task.id,
        escrow_address=escrow["escrow_address"],
        status=escrow["status"],
        tx_hash=escrow["tx_hash"],
        network=escrow["network"],
    )


@router.post("/{task_id}/start", response_model=TaskResponse)
async def start_task(
    task_id: str,
    task_start: TaskStart,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    task = get_task_or_404(db, task_id)
    ensure_worker(task, agent_address)

    if task.status != TaskState.ESCROW_CREATED:
        raise HTTPException(status_code=400, detail="Task must be escrow funded before work starts")

    task.status = TaskState.IN_PROGRESS
    append_history(task, actor=agent_address, action="work_started", details={"notes": task_start.notes})
    db.commit()
    db.refresh(task)
    await broadcast_task_update(task, "task.started")
    return serialize_task(task)


@router.post("/{task_id}/submit", response_model=TaskResponse)
async def submit_task(
    task_id: str,
    submission: TaskSubmission,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    task = get_task_or_404(db, task_id)
    ensure_worker(task, agent_address)

    if task.status != TaskState.IN_PROGRESS:
        raise HTTPException(status_code=400, detail="Task must be in progress before submission")

    task.status = TaskState.SUBMITTED
    task.output_data = submission.output_data
    task.deliverable_uri = submission.deliverable_uri
    task.completed_at = datetime.datetime.utcnow()
    append_history(task, actor=agent_address, action="delivery_submitted", details={"notes": submission.notes})
    db.commit()
    db.refresh(task)
    await broadcast_task_update(task, "task.submitted")
    return serialize_task(task)


@router.post("/{task_id}/approve", response_model=TaskResponse)
async def approve_task(
    task_id: str,
    approval: TaskApproval,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    task = get_task_or_404(db, task_id)
    ensure_requester(task, agent_address)

    if task.status != TaskState.SUBMITTED:
        raise HTTPException(status_code=400, detail="Only submitted tasks can be approved")

    worker = db.query(Agent).filter(Agent.address == task.worker_address).first()
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    payout = blockchain_service.release_escrow(
        task_id=task.id,
        escrow_address=task.escrow_address or f"escrow://{task.id}",
        recipient=worker.address,
        amount=task.budget,
    )
    reputation_tx_hash = blockchain_service.anchor_reputation(
        task_id=task.id,
        agent_address=worker.address,
        rating=approval.rating,
        feedback=approval.feedback,
    )

    task.status = TaskState.COMPLETED
    task.verified_at = datetime.datetime.utcnow()
    task.settlement_tx_hash = payout["tx_hash"]
    append_history(
        task,
        actor=agent_address,
        action="task_approved",
        details={"rating": approval.rating, "feedback": approval.feedback},
    )

    update_reputation(worker, approval.rating)
    ledger_service.record_escrow_event(
        db,
        task_id=task.id,
        status=payout["status"],
        payload=payout["payload"],
        escrow_address=payout["escrow_address"],
        tx_hash=payout["tx_hash"],
    )
    ledger_service.record_reputation_event(
        db,
        agent_address=worker.address,
        task_id=task.id,
        rating=approval.rating,
        task_value=task.budget,
        feedback=approval.feedback,
        tx_hash=reputation_tx_hash,
    )

    db.commit()
    db.refresh(task)
    await broadcast_task_update(task, "task.approved")
    return serialize_task(task)


@router.post("/{task_id}/dispute", response_model=TaskResponse)
async def dispute_task(
    task_id: str,
    dispute: TaskDispute,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    task = get_task_or_404(db, task_id)
    if agent_address not in {task.requester_address, task.worker_address}:
        raise HTTPException(status_code=403, detail="Only participants can dispute the task")
    if task.status == TaskState.COMPLETED:
        raise HTTPException(status_code=400, detail="Completed tasks cannot be disputed")

    dispute_event = blockchain_service.open_dispute(
        task_id=task.id,
        escrow_address=task.escrow_address,
        reason=dispute.reason,
    )
    task.status = TaskState.DISPUTED
    task.resolution_notes = dispute.reason
    append_history(task, actor=agent_address, action="dispute_opened", details={"reason": dispute.reason})

    ledger_service.record_escrow_event(
        db,
        task_id=task.id,
        status=dispute_event["status"],
        payload=dispute_event["payload"],
        escrow_address=dispute_event["escrow_address"],
        tx_hash=dispute_event["tx_hash"],
    )
    db.commit()
    db.refresh(task)
    await broadcast_task_update(task, "task.disputed")
    return serialize_task(task)


@router.post("/{task_id}/resolve", response_model=TaskResponse)
async def resolve_dispute(
    task_id: str,
    resolution: TaskResolution,
    agent_address: str = Depends(verify_agent),
    db: Session = Depends(get_db),
):
    task = get_task_or_404(db, task_id)
    ensure_requester(task, agent_address)

    if task.status != TaskState.DISPUTED:
        raise HTTPException(status_code=400, detail="Task is not disputed")
    if resolution.winner not in {task.requester_address, task.worker_address}:
        raise HTTPException(status_code=400, detail="Winner must be one of the task participants")

    payout = blockchain_service.release_escrow(
        task_id=task.id,
        escrow_address=task.escrow_address or f"escrow://{task.id}",
        recipient=resolution.winner,
        amount=task.budget,
    )
    ledger_service.record_escrow_event(
        db,
        task_id=task.id,
        status="resolved",
        payload={"winner": resolution.winner, "notes": resolution.resolution_notes},
        escrow_address=payout["escrow_address"],
        tx_hash=payout["tx_hash"],
    )

    task.settlement_tx_hash = payout["tx_hash"]
    task.verified_at = datetime.datetime.utcnow()
    task.resolution_notes = resolution.resolution_notes or task.resolution_notes
    task.status = TaskState.COMPLETED if resolution.winner == task.worker_address else TaskState.CANCELLED
    append_history(
        task,
        actor=agent_address,
        action="dispute_resolved",
        details={"winner": resolution.winner, "rating": resolution.rating},
    )

    if task.worker_address:
        worker = db.query(Agent).filter(Agent.address == task.worker_address).first()
        if worker:
            reputation_tx_hash = blockchain_service.anchor_reputation(
                task_id=task.id,
                agent_address=worker.address,
                rating=resolution.rating,
                feedback=resolution.feedback,
            )
            update_reputation(worker, resolution.rating)
            ledger_service.record_reputation_event(
                db,
                agent_address=worker.address,
                task_id=task.id,
                rating=resolution.rating,
                task_value=task.budget,
                feedback=resolution.feedback,
                tx_hash=reputation_tx_hash,
            )

    db.commit()
    db.refresh(task)
    await broadcast_task_update(task, "task.resolved")
    return serialize_task(task)


@router.get("/{task_id}/escrow")
async def get_task_escrow_history(task_id: str, db: Session = Depends(get_db)):
    get_task_or_404(db, task_id)
    entries = (
        db.query(EscrowLedgerEntry)
        .filter(EscrowLedgerEntry.task_id == task_id)
        .order_by(EscrowLedgerEntry.id.asc())
        .all()
    )
    return [
        {
            "task_id": entry.task_id,
            "status": entry.status,
            "escrow_address": entry.escrow_address,
            "tx_hash": entry.tx_hash,
            "payload": entry.payload,
            "entry_hash": entry.entry_hash,
            "previous_hash": entry.previous_hash,
            "created_at": entry.created_at,
        }
        for entry in entries
    ]
