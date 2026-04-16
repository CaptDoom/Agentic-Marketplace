from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from api.dependencies import get_db, require_admin
from models.commerce import Seller
from models.schemas import SellerApprovalPayload, SellerReviewResponse, SellerVerificationStatus
from services.jobs import job_queue

router = APIRouter()


@router.get("/admin/sellers", response_model=list[SellerReviewResponse])
async def list_sellers_for_review(
    status: SellerVerificationStatus | None = Query(default=None),
    admin_address: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Seller)
    if status is not None:
        query = query.filter(Seller.verification_status == status.value)

    sellers = query.order_by(Seller.created_at.desc()).all()
    return [
        SellerReviewResponse(
            id=seller.id,
            display_name=seller.display_name,
            slug=seller.slug,
            state=seller.state,
            verification_status=seller.verification_status,
            approval_notes=seller.approval_notes,
            approved_at=seller.approved_at,
            created_at=seller.created_at,
            product_count=len(seller.products),
        )
        for seller in sellers
    ]


@router.post("/admin/sellers/{seller_id}/approval")
async def update_seller_approval(
    seller_id: str,
    payload: SellerApprovalPayload,
    admin_address: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    seller = db.query(Seller).filter(Seller.id == seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    seller.verification_status = "approved" if payload.approved else "rejected"
    seller.approval_notes = payload.notes
    seller.approved_at = datetime.utcnow() if payload.approved else None
    db.commit()
    job_queue.enqueue("product-embeddings", {"seller_id": seller_id, "approved": payload.approved})
    return {"status": seller.verification_status, "seller_id": seller_id}
