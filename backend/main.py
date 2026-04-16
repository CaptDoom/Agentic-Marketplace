import json

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from api.routes import admin, agents, search, stats, tasks
from core.config import settings
from core.database import init_db
from services.realtime import realtime_manager

init_db()

app = FastAPI(title="Agent-to-Agent Economy Marketplace")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.FRONTEND_ORIGINS.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router, prefix="/api/v1/agents", tags=["Search"])
app.include_router(agents.router, prefix="/api/v1/agents", tags=["Agents"])
app.include_router(tasks.router, prefix="/api/v1/tasks", tags=["Tasks"])
app.include_router(stats.router, prefix="/api/v1/stats", tags=["Stats"])
app.include_router(admin.router, prefix="/api/v1", tags=["Admin"])


@app.websocket("/ws/agents/{agent_id}")
async def websocket_endpoint(websocket: WebSocket, agent_id: str):
    await realtime_manager.connect(websocket, agent_id)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                payload = json.loads(data)
            except Exception:
                payload = {"raw": data}
            await realtime_manager.send_json(
                agent_id,
                {
                    "type": "heartbeat",
                    "payload": payload,
                },
            )
    except WebSocketDisconnect:
        realtime_manager.disconnect(websocket, agent_id)


@app.get("/")
def root():
    return {
        "message": "Agent-to-agent economy marketplace is running",
        "features": [
            "capability_registry",
            "semantic_search",
            "escrow_lifecycle",
            "immutable_reputation_ledger",
            "live_stats_api",
            "signed_mutation_requests",
            "realtime_activity_broadcasts",
        ],
    }
