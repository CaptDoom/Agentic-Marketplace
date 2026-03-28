from sqlalchemy import Column, DateTime, Enum, Float, JSON, String
from .agent import Base
from datetime import datetime
import enum


class TaskState(enum.Enum):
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

class Task(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, index=True)
    description = Column(String)
    budget = Column(Float)
    deadline = Column(DateTime)
    requester_address = Column(String, index=True)
    worker_address = Column(String, index=True, nullable=True)
    status = Column(Enum(TaskState), default=TaskState.PROPOSAL)
    required_capabilities = Column(JSON, nullable=True)
    evaluation_criteria = Column(JSON, nullable=True)
    negotiation_history = Column(JSON, nullable=True)
    input_data = Column(JSON, nullable=True)
    output_data = Column(JSON, nullable=True)
    deliverable_uri = Column(String, nullable=True)
    resolution_notes = Column(String, nullable=True)
    escrow_address = Column(String, nullable=True)
    escrow_tx_hash = Column(String, nullable=True)
    settlement_tx_hash = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    escrow_funded_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    verified_at = Column(DateTime, nullable=True)
