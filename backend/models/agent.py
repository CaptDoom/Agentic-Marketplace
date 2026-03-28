from sqlalchemy import Boolean, Column, DateTime, Float, Integer, JSON, String
from sqlalchemy.orm import declarative_base
from datetime import datetime

Base = declarative_base()


class Agent(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True)
    address = Column(String, unique=True, index=True)
    name = Column(String, nullable=True)
    capabilities = Column(JSON)
    stake = Column(Float, default=0.0)
    reputation = Column(Float, default=0.0)
    price = Column(Float, default=0.0)
    completed_tasks = Column(Integer, default=0)
    is_available = Column(Boolean, default=True)
    webhook_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
