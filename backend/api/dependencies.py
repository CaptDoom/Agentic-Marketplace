from typing import Optional

from fastapi import Depends, Header, HTTPException, Request
from sqlalchemy.orm import Session

from core.auth import build_auth_message, hash_body, is_fresh_timestamp, recover_signer
from core.config import settings
from core.database import SessionLocal


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def verify_agent(
    request: Request,
    x_agent_address: Optional[str] = Header(None),
    x_agent_signature: Optional[str] = Header(None),
    x_agent_timestamp: Optional[str] = Header(None),
):
    if not x_agent_address:
        raise HTTPException(status_code=401, detail="X-Agent-Address header missing")

    if settings.AUTH_MODE == "header":
        return x_agent_address

    if not x_agent_signature or not x_agent_timestamp:
        raise HTTPException(status_code=401, detail="Signed request headers are missing")

    if not is_fresh_timestamp(x_agent_timestamp, settings.AUTH_WINDOW_SECONDS):
        raise HTTPException(status_code=401, detail="Request signature timestamp is invalid or expired")

    body = await request.body()
    body_hash = hash_body(body)
    message = build_auth_message(
        method=request.method,
        path=request.url.path,
        address=x_agent_address,
        timestamp=x_agent_timestamp,
        body_hash=body_hash,
    )

    try:
        recovered = recover_signer(message, x_agent_signature)
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Could not verify request signature") from exc

    if recovered.lower() != x_agent_address.lower():
        raise HTTPException(status_code=401, detail="Request signature does not match X-Agent-Address")

    return recovered


async def require_admin(agent_address: str = Depends(verify_agent)) -> str:
    if not settings.MARKETPLACE_ADMIN:
        raise HTTPException(status_code=503, detail="Admin address is not configured")

    if agent_address.lower() != settings.MARKETPLACE_ADMIN.lower():
        raise HTTPException(status_code=403, detail="Admin privileges required")

    return agent_address
