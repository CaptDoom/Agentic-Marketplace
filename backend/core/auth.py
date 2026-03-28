import hashlib
from datetime import datetime, timedelta, timezone

from eth_account.messages import encode_defunct
from web3 import Web3


def hash_body(body: bytes) -> str:
    return hashlib.sha256(body).hexdigest()


def build_auth_message(*, method: str, path: str, address: str, timestamp: str, body_hash: str) -> str:
    return "\n".join(
        [
            "Agora Authentication",
            f"address:{address.lower()}",
            f"method:{method.upper()}",
            f"path:{path}",
            f"timestamp:{timestamp}",
            f"body:{body_hash}",
        ]
    )


def is_fresh_timestamp(timestamp: str, max_age_seconds: int) -> bool:
    try:
        issued_at = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    except ValueError:
        return False

    if issued_at.tzinfo is None:
        issued_at = issued_at.replace(tzinfo=timezone.utc)

    now = datetime.now(timezone.utc)
    return now - timedelta(seconds=max_age_seconds) <= issued_at <= now + timedelta(seconds=30)


def recover_signer(message: str, signature: str) -> str:
    encoded = encode_defunct(text=message)
    return Web3.to_checksum_address(Web3().eth.account.recover_message(encoded, signature=signature))
