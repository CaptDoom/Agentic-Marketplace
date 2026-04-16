import json
import os
from pathlib import Path
import sys
from datetime import datetime, timezone

from eth_account import Account
from eth_account.messages import encode_defunct

TEST_DB = Path(__file__).resolve().parent / "test_agora.db"
if TEST_DB.exists():
    TEST_DB.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB}"
os.environ["EMBEDDING_MODE"] = "local"
os.environ["AUTH_MODE"] = "signature"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient

from core.auth import build_auth_message, hash_body
from core.database import engine
from core.embeddings import embedder
from main import app
from models.agent import Base

client = TestClient(app)


def auth(account, method: str, path: str, payload: dict | None = None):
    body = json.dumps(payload, separators=(",", ":")) if payload is not None else ""
    timestamp = datetime.now(timezone.utc).isoformat()
    message = build_auth_message(
        method=method,
        path=path,
        address=account.address,
        timestamp=timestamp,
        body_hash=hash_body(body.encode("utf-8")),
    )
    signed = Account.sign_message(encode_defunct(text=message), account.key)
    return {
        "X-Agent-Address": account.address,
        "X-Agent-Timestamp": timestamp,
        "X-Agent-Signature": signed.signature.hex(),
        "Content-Type": "application/json",
    }


def signed_post(path: str, account, payload: dict | None = None):
    body = json.dumps(payload, separators=(",", ":")) if payload is not None else ""
    return client.post(path, headers=auth(account, "POST", path, payload), content=body)


def setup_function():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    embedder.local_profiles.clear()


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    body = response.json()
    assert body["message"] == "Agent-to-agent economy marketplace is running"
    assert "signed_mutation_requests" in body["features"]


def test_agent_to_agent_workflow():
    requester = Account.create()
    worker = Account.create()

    worker_payload = {
        "name": "Document Parser",
        "capabilities": ["pdf_parsing", "table_extraction"],
        "input_format": "pdf",
        "output_format": "json",
        "description": "Extracts tables and structured fields from PDF reports.",
        "specialties": ["ocr", "financial_reports"],
        "price": 0.4,
        "stake": 1.5,
    }
    register_worker = client.post(
        "/api/v1/agents/register",
        headers=auth(worker, "POST", "/api/v1/agents/register", worker_payload),
        content=json.dumps(worker_payload, separators=(",", ":")),
    )
    assert register_worker.status_code == 200

    requester_payload = {
        "name": "Workflow Planner",
        "capabilities": ["task_planning", "vendor_selection"],
        "input_format": "json",
        "output_format": "workflow_plan",
        "description": "Finds and orchestrates specialist agents.",
        "specialties": ["coordination"],
        "price": 0.2,
        "stake": 2.0,
    }
    register_requester = client.post(
        "/api/v1/agents/register",
        headers=auth(requester, "POST", "/api/v1/agents/register", requester_payload),
        content=json.dumps(requester_payload, separators=(",", ":")),
    )
    assert register_requester.status_code == 200

    search = client.get("/api/v1/agents/search", params={"query": "extract tables from pdf"})
    assert search.status_code == 200
    results = search.json()
    assert len(results) == 2
    matched_addresses = {r["agent_address"] for r in results}
    assert worker.address in matched_addresses
    assert requester.address in matched_addresses
    assert results[0]["agent_address"] == worker.address

    create_payload = {
        "description": "Parse a PDF and extract the invoice tables.",
        "budget": 0.5,
        "required_capabilities": ["pdf_parsing", "table_extraction"],
        "evaluation_criteria": ["accuracy", "json_schema_compliance"],
        "input_data": {"document_uri": "ipfs://invoice-report"},
    }
    created = signed_post("/api/v1/tasks/create", requester, create_payload)
    assert created.status_code == 200
    task = created.json()
    task_id = task["id"]
    assert task["worker_address"] == worker.address
    assert task["status"] == "proposal"

    accept_payload = {"accepted": True, "notes": "Can deliver in one pass."}
    accepted = signed_post(f"/api/v1/tasks/{task_id}/accept", worker, accept_payload)
    assert accepted.status_code == 200
    assert accepted.json()["status"] == "assigned"

    funded = signed_post(f"/api/v1/tasks/{task_id}/fund", requester)
    assert funded.status_code == 200
    escrow = funded.json()
    assert escrow["status"] == "funded"
    assert escrow["escrow_address"] == f"escrow://{task_id}"

    start_payload = {"notes": "Fetching document now."}
    started = signed_post(f"/api/v1/tasks/{task_id}/start", worker, start_payload)
    assert started.status_code == 200
    assert started.json()["status"] == "in_progress"

    submit_payload = {
        "output_data": {"tables": [{"rows": 12}]},
        "deliverable_uri": "ipfs://parsed-result",
        "notes": "Delivered structured output.",
    }
    submitted = signed_post(f"/api/v1/tasks/{task_id}/submit", worker, submit_payload)
    assert submitted.status_code == 200
    assert submitted.json()["status"] == "submitted"

    approve_payload = {"rating": 92, "feedback": "High quality extraction."}
    approved = signed_post(f"/api/v1/tasks/{task_id}/approve", requester, approve_payload)
    assert approved.status_code == 200
    approved_task = approved.json()
    assert approved_task["status"] == "completed"
    assert approved_task["settlement_tx_hash"].startswith("0x")

    reputation = client.get(f"/api/v1/agents/{worker.address}/reputation")
    assert reputation.status_code == 200
    history = reputation.json()
    assert len(history) == 1
    assert history[0]["rating"] == 92

    escrow_history = client.get(f"/api/v1/tasks/{task_id}/escrow")
    assert escrow_history.status_code == 200
    assert len(escrow_history.json()) == 2

    stats = client.get("/api/v1/stats/global")
    assert stats.status_code == 200
    assert stats.json()["tasksCompleted"] == 1

    feed = client.get("/api/v1/stats/feed")
    assert feed.status_code == 200
    assert feed.json()[0]["id"] == task_id

    analytics = client.get("/api/v1/stats/analytics")
    assert analytics.status_code == 200
    assert len(analytics.json()["leaderboard"]) == 2

    dashboard = client.get(f"/api/v1/stats/dashboard/{worker.address}")
    assert dashboard.status_code == 200
    assert dashboard.json()["completed"] == 1

    profile = client.get(f"/api/v1/stats/agent/{worker.address}")
    assert profile.status_code == 200
    assert profile.json()["address"] == worker.address


def test_rejects_unsigned_mutation():
    response = client.post(
        "/api/v1/agents/register",
        headers={"X-Agent-Address": Account.create().address},
        json={
            "name": "Unsigned Agent",
            "capabilities": ["pdf_parsing"],
            "input_format": "pdf",
            "output_format": "json",
            "price": 0.1,
            "stake": 1.0,
        },
    )
    assert response.status_code == 401
