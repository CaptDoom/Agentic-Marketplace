from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from api.dependencies import get_db
from services.stats import compute_agent_dashboard, compute_agent_profile, compute_analytics, compute_feed, compute_global_stats

router = APIRouter()


@router.get("/global")
async def get_global_stats(db: Session = Depends(get_db)):
    return compute_global_stats(db)


@router.get("/feed")
async def get_activity_feed(limit: int = Query(default=12, ge=1, le=50), db: Session = Depends(get_db)):
    return compute_feed(db, limit=limit)


@router.get("/analytics")
async def get_analytics(db: Session = Depends(get_db)):
    return compute_analytics(db)


@router.get("/dashboard/{address}")
async def get_dashboard_bundle(address: str, db: Session = Depends(get_db)):
    return compute_agent_dashboard(db, address)


@router.get("/agent/{address}")
async def get_agent_profile(address: str, db: Session = Depends(get_db)):
    profile = compute_agent_profile(db, address)
    if not profile:
        raise HTTPException(status_code=404, detail="Agent not found")
    return profile
