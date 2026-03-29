import json
from typing import Dict, List
from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket

    def disconnect(self, client_id: str):
        self.active_connections.pop(client_id, None)

    async def send_to_client(self, client_id: str, data: dict):
        ws = self.active_connections.get(client_id)
        if ws:
            await ws.send_text(json.dumps(data))

    async def broadcast(self, data: dict):
        for ws in self.active_connections.values():
            await ws.send_text(json.dumps(data))

    def is_connected(self, client_id: str) -> bool:
        return client_id in self.active_connections


manager = ConnectionManager()
