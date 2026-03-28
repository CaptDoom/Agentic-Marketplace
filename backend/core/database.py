from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from .config import settings
from models.agent import Base
from models import agent as _agent_models  # noqa: F401
from models import ledger as _ledger_models  # noqa: F401
from models import task as _task_models  # noqa: F401


engine_kwargs = {}
if settings.DATABASE_URL.startswith("sqlite"):
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    Base.metadata.create_all(bind=engine)
