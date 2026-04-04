from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class SellerVerificationStatus(str, Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class AchievementStatus(str, Enum):
    unlocked = "unlocked"
    claimed = "claimed"


class OrderStatus(str, Enum):
    pending = "pending"
    paid = "paid"
    failed = "failed"
    cancelled = "cancelled"


class FeatureFilter(str, Enum):
    ar = "ar"
    video = "video"
    gi = "gi"
    organic = "organic"


class OtpRequestPayload(BaseModel):
    phone: str = Field(min_length=10, max_length=20)
    channel: str = Field(default="sms")


class OtpVerifyPayload(BaseModel):
    phone: str = Field(min_length=10, max_length=20)
    code: str = Field(min_length=4, max_length=8)
    full_name: str | None = Field(default=None, max_length=120)


class AuthSessionResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserProfile"


class ProductFilterParams(BaseModel):
    query: str | None = None
    category: str | None = None
    state: str | None = None
    min_price: int | None = Field(default=None, ge=0)
    max_price: int | None = Field(default=None, ge=0)
    sort: str = "popularity"
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=12, ge=1, le=48)
    features: list[FeatureFilter] = Field(default_factory=list)


class MediaItem(BaseModel):
    id: str
    media_type: str
    url: str
    alt_text: str | None = None
    is_primary: bool = False


class ProvenanceEntryResponse(BaseModel):
    id: str
    stage_name: str
    location: str
    artisan_name: str | None = None
    image_url: str | None = None
    video_url: str | None = None
    description: str | None = None
    sort_order: int


class ProductCardResponse(BaseModel):
    id: str
    slug: str
    name: str
    subtitle: str | None = None
    category: str
    state: str
    price_paise: int
    compare_at_paise: int | None = None
    rating_average: float
    review_count: int
    primary_image_url: str
    primary_video_url: str | None = None
    country_of_origin: str
    seller_name: str
    has_ar: bool
    has_video: bool
    is_gi_tagged: bool
    is_organic: bool
    badges: list[str]


class ProductDetailResponse(ProductCardResponse):
    description: str
    colors: list[str] = Field(default_factory=list)
    sizes: list[str] = Field(default_factory=list)
    trust_notes: list[str] = Field(default_factory=list)
    provenance_summary: list[ProvenanceEntryResponse] = Field(default_factory=list)
    media: list[MediaItem] = Field(default_factory=list)


class ProductListResponse(BaseModel):
    items: list[ProductCardResponse]
    total: int
    page: int
    page_size: int


class DiscoverRequest(BaseModel):
    query: str = Field(min_length=3, max_length=500)
    category: str | None = None
    state: str | None = None
    max_price: int | None = Field(default=None, ge=0)
    occasion: str | None = None


class DiscoverResponse(BaseModel):
    explanation: str
    products: list[ProductCardResponse]
    trace: dict[str, Any]


class OrderAddress(BaseModel):
    full_name: str
    phone: str
    address_line1: str
    city: str
    state: str
    pincode: str = Field(min_length=6, max_length=10)


class OrderItemPayload(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, le=10)


class OrderCreatePayload(BaseModel):
    items: list[OrderItemPayload]
    address: OrderAddress
    note: str | None = None


class OrderSummaryResponse(BaseModel):
    id: str
    status: OrderStatus
    subtotal_paise: int
    shipping_paise: int
    discount_paise: int
    gst_paise: int
    total_paise: int
    razorpay_order_id: str | None = None
    payment_reference: str | None = None


class BadgeItem(BaseModel):
    state_code: str
    state_name: str
    unlocked_at: datetime | None = None


class AchievementItem(BaseModel):
    achievement_key: str
    title: str
    description: str
    reward: str
    status: AchievementStatus
    unlocked_at: datetime | None = None
    claimed_at: datetime | None = None


class UserBadgeResponse(BaseModel):
    unlocked_states: list[BadgeItem]
    achievements: list[AchievementItem]
    unlocked_count: int
    next_reward: str


class UserProfile(BaseModel):
    id: str
    phone: str
    full_name: str | None = None
    email: str | None = None


class SellerApprovalPayload(BaseModel):
    approved: bool = True
    notes: str | None = None


class SellerReviewResponse(BaseModel):
    id: str
    display_name: str
    slug: str
    state: str
    verification_status: SellerVerificationStatus
    approval_notes: str | None = None
    approved_at: datetime | None = None
    created_at: datetime
    product_count: int = 0
