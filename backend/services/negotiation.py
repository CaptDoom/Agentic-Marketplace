import aiohttp
from core.config import settings

try:
    from eth_account.messages import encode_defunct
    from web3 import Web3
except Exception:
    encode_defunct = None
    Web3 = None

class NegotiationService:
    def __init__(self):
        self.w3 = Web3() if Web3 else None
        # Private key for marketplace backend to sign internal things
        self.private_key = settings.PRIVATE_KEY
        
    def sign_proposal(self, msg_dict: dict) -> str:
        if not self.private_key or not self.w3 or not encode_defunct:
            return ""
        # Simple string representation for MVP signing
        message = str(msg_dict)
        msg_hash = encode_defunct(text=message)
        signed_message = self.w3.eth.account.sign_message(msg_hash, private_key=self.private_key)
        return signed_message.signature.hex()

    async def propose_task(self, task, worker):
        if not worker.webhook_url:
            return None
            
        proposal = {
            "task_id": str(task.id),
            "description": task.description,
            "budget": task.budget,
            "deadline": task.deadline.isoformat() if task.deadline else None,
            "requester": task.requester_address
        }
        
        signature = self.sign_proposal(proposal)
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    worker.webhook_url,
                    json=proposal,
                    headers={"X-Signature": signature}
                ) as resp:
                    if resp.status == 200:
                        return await resp.json()
                    return None
        except Exception as e:
            print(f"Failed to propose task to worker {worker.address}: {e}")
            return None
