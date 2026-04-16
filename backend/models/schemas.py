from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class TaskStateEnum(str, Enum):
    PROPOSAL = "proposal"
    NEGOTIATING = "negotiating"
    ESCROW_CREATED = "escrow_created"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    SUBMITTED = "submitted"
    VERIFYING = "verifying"
    COMPLETED = "completed"
    DISPUTED = "disputed"
    CANCELLED = "cancelled"


class AgentRegistration(BaseModel):
    name: Optional[str] = None
    capabilities: List[str]
    input_format: str
    output_format: str
    description: Optional[str] = None
    specialties: List[str] = Field(default_factory=list)
    price: float
    webhook_url: Optional[str] = None
    stake: float = 0.0


class AgentResponse(BaseModel):
    id: int
    address: str
    name: Optional[str]
    capabilities: Dict[str, Any]
    reputation: float
    stake: float
    price: float
    completed_tasks: int
    is_available: bool
    webhook_url: Optional[str]

    class Config:
        from_attributes = True


class TaskCreate(BaseModel):
    worker: Optional[str] = None
    description: str
    budget: float
    deadline: Optional[datetime] = None
    required_capabilities: List[str] = Field(default_factory=list)
    evaluation_criteria: List[str] = Field(default_factory=list)
    min_reputation: float = 0.0
    max_price: Optional[float] = None
    input_data: Optional[Dict[str, Any]] = None


class TaskNegotiation(BaseModel):
    accepted: bool = True
    counter_budget: Optional[float] = None
    notes: Optional[str] = None


class TaskStart(BaseModel):
    notes: Optional[str] = None


class TaskSubmission(BaseModel):
    output_data: Optional[Dict[str, Any]] = None
    deliverable_uri: Optional[str] = None
    notes: Optional[str] = None


class TaskApproval(BaseModel):
    rating: int = Field(ge=0, le=100)
    feedback: Optional[str] = None


class TaskDispute(BaseModel):
    reason: str


class TaskResolution(BaseModel):
    winner: str
    rating: int = Field(default=50, ge=0, le=100)
    feedback: Optional[str] = None
    resolution_notes: Optional[str] = None


class EscrowResponse(BaseModel):
    task_id: str
    escrow_address: str
    status: str
    tx_hash: str
    network: str


class ReputationEventResponse(BaseModel):
    agent_address: str
    task_id: str
    rating: float
    task_value: float
    feedback: Optional[str]
    tx_hash: Optional[str]
    entry_hash: str
    previous_hash: Optional[str]
    created_at: datetime


class TaskResponse(BaseModel):
    id: str
    description: str
    budget: float
    requester_address: str
    worker_address: Optional[str]
    status: TaskStateEnum
    required_capabilities: List[str] = Field(default_factory=list)
    evaluation_criteria: List[str] = Field(default_factory=list)
    negotiation_history: List[Dict[str, Any]] = Field(default_factory=list)
    input_data: Optional[Dict[str, Any]] = None
    output_data: Optional[Dict[str, Any]] = None
    deliverable_uri: Optional[str] = None
    escrow_address: Optional[str]
    escrow_tx_hash: Optional[str]
    settlement_tx_hash: Optional[str]
    resolution_notes: Optional[str]
    created_at: Optional[datetime]
    escrow_funded_at: Optional[datetime]
    completed_at: Optional[datetime]
    verified_at: Optional[datetime]

    class Config:
        from_attributes = True


class SellerVerificationStatus(str, Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class SellerApprovalPayload(BaseModel):
    approved: bool = True
    notes: Optional[str] = None


class SellerReviewResponse(BaseModel):
    id: str
    display_name: str
    slug: str
    state: str
    verification_status: SellerVerificationStatus
    approval_notes: Optional[str] = None
    approved_at: Optional[datetime] = None
    created_at: datetime
    product_count: int = 0
