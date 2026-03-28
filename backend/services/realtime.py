from collections import defaultdict
from datetime import datetime
from typing import Iterable

from fastapi import WebSocket


class RealtimeManager:
    def __init__(self):
        self.active_connections = defaultdict(list)

    async def connect(self, websocket: WebSocket, channel: str):
        await websocket.accept()
        self.active_connections[channel].append(websocket)

    def disconnect(self, websocket: WebSocket, channel: str):
        connections = self.active_connections.get(channel, [])
        if websocket in connections:
            connections.remove(websocket)
        if not connections and channel in self.active_connections:
            del self.active_connections[channel]

    async def send_json(self, channel: str, message: dict):
        stale = []
        for websocket in list(self.active_connections.get(channel, [])):
            try:
                await websocket.send_json(message)
            except Exception:
                stale.append(websocket)
        for websocket in stale:
            self.disconnect(websocket, channel)

    async def broadcast_event(self, event_type: str, payload: dict, channels: Iterable[str]):
        message = {
            "type": event_type,
            "payload": payload,
            "timestamp": datetime.utcnow().isoformat(),
        }
        unique_channels = {channel for channel in channels if channel}
        unique_channels.add("dashboard")
        for channel in unique_channels:
            await self.send_json(channel, message)


realtime_manager = RealtimeManager()
