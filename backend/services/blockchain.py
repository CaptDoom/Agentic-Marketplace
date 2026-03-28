import hashlib
import json
from typing import Dict, Optional

from core.config import settings


class BlockchainService:
    def __init__(self):
        self.network = "hardhat" if settings.ETHEREUM_RPC_URL else "journal"

    def _hash(self, prefix: str, payload: Dict) -> str:
        raw = json.dumps(payload, sort_keys=True, default=str)
        digest = hashlib.sha256(f"{prefix}:{raw}".encode("utf-8")).hexdigest()
        return f"0x{digest}"

    def create_escrow(self, *, task_id: str, requester: str, worker: str, budget: float):
        payload = {
            "task_id": task_id,
            "requester": requester,
            "worker": worker,
            "budget": budget,
            "factory_address": settings.ESCROW_FACTORY_ADDRESS or "journal-factory",
        }
        return {
            "task_id": task_id,
            "escrow_address": f"escrow://{task_id}",
            "status": "funded",
            "tx_hash": self._hash("escrow_created", payload),
            "network": self.network,
            "payload": payload,
        }

    def release_escrow(
        self,
        *,
        task_id: str,
        escrow_address: str,
        recipient: str,
        amount: float,
    ):
        payload = {
            "task_id": task_id,
            "escrow_address": escrow_address,
            "recipient": recipient,
            "amount": amount,
        }
        return {
            "task_id": task_id,
            "escrow_address": escrow_address,
            "status": "released",
            "tx_hash": self._hash("escrow_released", payload),
            "network": self.network,
            "payload": payload,
        }

    def open_dispute(self, *, task_id: str, escrow_address: Optional[str], reason: str):
        payload = {
            "task_id": task_id,
            "escrow_address": escrow_address,
            "reason": reason,
        }
        return {
            "task_id": task_id,
            "escrow_address": escrow_address or f"escrow://{task_id}",
            "status": "disputed",
            "tx_hash": self._hash("escrow_disputed", payload),
            "network": self.network,
            "payload": payload,
        }

    def anchor_reputation(
        self,
        *,
        task_id: str,
        agent_address: str,
        rating: float,
        feedback: Optional[str],
    ) -> str:
        payload = {
            "task_id": task_id,
            "agent_address": agent_address,
            "rating": rating,
            "feedback": feedback,
            "reputation_contract": settings.REPUTATION_CONTRACT_ADDRESS or "journal-ledger",
        }
        return self._hash("reputation_anchor", payload)


blockchain_service = BlockchainService()
