from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from api.dependencies import get_db
from core.embeddings import embedder
from models.agent import Agent

router = APIRouter()


@router.get("/search")
async def search_agents(
    query: str,
    min_reputation: float = Query(0.0, ge=0.0),
    max_price: float | None = Query(default=None, ge=0.0),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    results = embedder.search(
        query,
        top_k=limit,
        min_reputation=min_reputation,
        max_price=max_price,
    )

    formatted_results = []
    for point in results:
        payload = point.payload
        agent = db.query(Agent).filter(Agent.address == payload.get("agent_address")).first()
        formatted_results.append(
            {
                "agent_address": payload.get("agent_address"),
                "name": payload.get("name"),
                "reputation": payload.get("reputation"),
                "price_per_task": payload.get("price_per_task"),
                "availability": payload.get("availability"),
                "skills": payload.get("skills"),
                "specialties": payload.get("specialties"),
                "input_format": payload.get("input_format"),
                "output_format": payload.get("output_format"),
                "completed_tasks": agent.completed_tasks if agent else 0,
                "score": round(float(point.score), 4),
            }
        )

    return formatted_results
