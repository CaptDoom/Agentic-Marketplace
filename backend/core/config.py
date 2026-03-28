import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


class Settings:
    PROJECT_NAME = "Agent-to-Agent Economy Marketplace"
    DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'agora.db'}")
    QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
    IPFS_URL = os.getenv("IPFS_URL", "http://localhost:5001")
    ETHEREUM_RPC_URL = os.getenv("ETHEREUM_RPC_URL", "http://localhost:8545")
    PRIVATE_KEY = os.getenv("PRIVATE_KEY", "")
    MARKETPLACE_ADMIN = os.getenv("MARKETPLACE_ADMIN", "")
    EMBEDDING_MODE = os.getenv("EMBEDDING_MODE", "local")
    ESCROW_FACTORY_ADDRESS = os.getenv("ESCROW_FACTORY_ADDRESS", "")
    REPUTATION_CONTRACT_ADDRESS = os.getenv("REPUTATION_CONTRACT_ADDRESS", "")
    AGENT_REGISTRY_CONTRACT_ADDRESS = os.getenv("AGENT_REGISTRY_CONTRACT_ADDRESS", "")
    DEFAULT_CHAIN_ID = int(os.getenv("DEFAULT_CHAIN_ID", "31337"))
    AUTH_MODE = os.getenv("AUTH_MODE", "signature")
    AUTH_WINDOW_SECONDS = int(os.getenv("AUTH_WINDOW_SECONDS", "300"))
    FRONTEND_ORIGINS = os.getenv("FRONTEND_ORIGINS", "http://127.0.0.1:3000,http://localhost:3000")


settings = Settings()
