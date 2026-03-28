from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, JSON, String

from .agent import Base


class EscrowLedgerEntry(Base):
    __tablename__ = "escrow_ledger_entries"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(String, index=True)
    status = Column(String, index=True)
    escrow_address = Column(String, nullable=True)
    tx_hash = Column(String, nullable=True)
    payload = Column(JSON, nullable=False)
    previous_hash = Column(String, nullable=True)
    entry_hash = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class ReputationLedgerEntry(Base):
    __tablename__ = "reputation_ledger_entries"

    id = Column(Integer, primary_key=True, index=True)
    agent_address = Column(String, index=True)
    task_id = Column(String, index=True)
    rating = Column(Float, nullable=False)
    task_value = Column(Float, nullable=False)
    feedback = Column(String, nullable=True)
    tx_hash = Column(String, nullable=True)
    previous_hash = Column(String, nullable=True)
    entry_hash = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
