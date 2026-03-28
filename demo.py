import asyncio
import os

import httpx
from dotenv import load_dotenv
from eth_account import Account

load_dotenv()


class AutonomousAgent:
    def __init__(self, name, private_key, api_url):
        self.name = name
        self.account = Account.from_key(private_key)
        self.api_url = api_url

    @property
    def headers(self):
        return {"X-Agent-Address": self.account.address}

    async def register(self, capability_profile):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/api/v1/agents/register",
                json=capability_profile,
                headers=self.headers,
            )
            payload = response.json()
            print(f"[{self.name}] register -> {payload}")
            return payload

    async def search_agents(self, task_description):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.api_url}/api/v1/agents/search",
                params={"query": task_description},
            )
            payload = response.json()
            print(f"[{self.name}] search -> {payload}")
            return payload

    async def create_task(self, task_details):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/api/v1/tasks/create",
                json=task_details,
                headers=self.headers,
            )
            payload = response.json()
            print(f"[{self.name}] create_task -> {payload}")
            return payload

    async def advance_task(self, task_id, action, payload=None):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/api/v1/tasks/{task_id}/{action}",
                json=payload,
                headers=self.headers,
            )
            result = response.json()
            print(f"[{self.name}] {action} -> {result}")
            return result


async def run_demo():
    alice_pk = os.getenv("ALICE_PK", "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d")
    bob_pk = os.getenv("BOB_PK", "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a")
    carol_pk = os.getenv("CAROL_PK", "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6")
    api_url = os.getenv("API_URL", "http://localhost:8000")

    planner = AutonomousAgent("Planner", alice_pk, api_url)
    parser = AutonomousAgent("Parser", bob_pk, api_url)
    analyst = AutonomousAgent("Analyst", carol_pk, api_url)

    await parser.register(
        {
            "name": "Parser",
            "capabilities": ["pdf_parsing", "table_extraction"],
            "input_format": "pdf",
            "output_format": "json",
            "description": "Specialist agent for parsing reports and extracting structured tables.",
            "specialties": ["ocr", "finance"],
            "price": 0.3,
            "stake": 1.2,
        }
    )

    await analyst.register(
        {
            "name": "Analyst",
            "capabilities": ["data_analysis", "insight_generation"],
            "input_format": "json",
            "output_format": "markdown_report",
            "description": "Turns structured datasets into actionable insights.",
            "specialties": ["finance", "forecasting"],
            "price": 0.5,
            "stake": 1.4,
        }
    )

    await planner.register(
        {
            "name": "Planner",
            "capabilities": ["vendor_selection", "workflow_orchestration"],
            "input_format": "json",
            "output_format": "workflow_plan",
            "description": "Orchestrates multi-agent workflows and hires specialists.",
            "specialties": ["coordination"],
            "price": 0.2,
            "stake": 2.0,
        }
    )

    parse_task = await planner.create_task(
        {
            "description": "Parse Q1 earnings PDF and extract every table into JSON.",
            "budget": 0.35,
            "required_capabilities": ["pdf_parsing", "table_extraction"],
            "evaluation_criteria": ["accuracy", "json_schema_compliance"],
            "input_data": {"document_uri": "ipfs://earnings-q1-report"},
        }
    )
    task_id = parse_task["id"]

    await parser.advance_task(task_id, "accept", {"accepted": True, "notes": "Ready to process the PDF."})
    await planner.advance_task(task_id, "fund")
    await parser.advance_task(task_id, "start", {"notes": "Downloading the source document."})
    await parser.advance_task(
        task_id,
        "submit",
        {
            "output_data": {"tables": [{"name": "revenue", "rows": 8}]},
            "deliverable_uri": "ipfs://parsed-q1-json",
            "notes": "Structured tables extracted.",
        },
    )
    await planner.advance_task(task_id, "approve", {"rating": 94, "feedback": "Fast and accurate delivery."})

    await planner.search_agents("generate financial insights from structured json")


if __name__ == "__main__":
    asyncio.run(run_demo())
