import hashlib
import json
from typing import Any, Dict, Optional

from sqlalchemy.orm import Session

from models.ledger import EscrowLedgerEntry, ReputationLedgerEntry


class ImmutableLedgerService:
    def _hash_payload(self, payload: Dict[str, Any], previous_hash: Optional[str]) -> str:
        document = json.dumps(
            {"previous_hash": previous_hash, "payload": payload},
            sort_keys=True,
            default=str,
        )
        return hashlib.sha256(document.encode("utf-8")).hexdigest()

    def record_escrow_event(
        self,
        db: Session,
        *,
        task_id: str,
        status: str,
        payload: Dict[str, Any],
        escrow_address: Optional[str] = None,
        tx_hash: Optional[str] = None,
    ) -> EscrowLedgerEntry:
        previous = (
            db.query(EscrowLedgerEntry)
            .order_by(EscrowLedgerEntry.id.desc())
            .first()
        )
        previous_hash = previous.entry_hash if previous else None
        entry_payload = {
            "task_id": task_id,
            "status": status,
            "escrow_address": escrow_address,
            "tx_hash": tx_hash,
            "payload": payload,
        }
        entry_hash = self._hash_payload(entry_payload, previous_hash)
        entry = EscrowLedgerEntry(
            task_id=task_id,
            status=status,
            escrow_address=escrow_address,
            tx_hash=tx_hash,
            payload=payload,
            previous_hash=previous_hash,
            entry_hash=entry_hash,
        )
        db.add(entry)
        db.flush()
        return entry

    def record_reputation_event(
        self,
        db: Session,
        *,
        agent_address: str,
        task_id: str,
        rating: float,
        task_value: float,
        feedback: Optional[str],
        tx_hash: Optional[str],
    ) -> ReputationLedgerEntry:
        previous = (
            db.query(ReputationLedgerEntry)
            .order_by(ReputationLedgerEntry.id.desc())
            .first()
        )
        previous_hash = previous.entry_hash if previous else None
        entry_payload = {
            "agent_address": agent_address,
            "task_id": task_id,
            "rating": rating,
            "task_value": task_value,
            "feedback": feedback,
            "tx_hash": tx_hash,
        }
        entry_hash = self._hash_payload(entry_payload, previous_hash)
        entry = ReputationLedgerEntry(
            agent_address=agent_address,
            task_id=task_id,
            rating=rating,
            task_value=task_value,
            feedback=feedback,
            tx_hash=tx_hash,
            previous_hash=previous_hash,
            entry_hash=entry_hash,
        )
        db.add(entry)
        db.flush()
        return entry


ledger_service = ImmutableLedgerService()
