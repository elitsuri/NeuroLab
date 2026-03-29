import json
import uuid
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.routes.pipeline import router as pipeline_router
from app.websocket.manager import manager
from app.services.executor import execute_pipeline

app = FastAPI(
    title="NeuroLab Pipeline Engine",
    description="Real-time AI pipeline execution backend for NeuroLab",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(pipeline_router)


@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(websocket, client_id)
    try:
        while True:
            raw = await websocket.receive_text()
            message = json.loads(raw)
            msg_type = message.get("type")

            if msg_type == "execute_pipeline":
                await manager.send_to_client(
                    client_id,
                    {"type": "execution_started", "message": "Pipeline execution starting..."},
                )

                nodes = message.get("nodes", [])
                edges = message.get("edges", [])

                async def on_step(step_data: dict):
                    await manager.send_to_client(
                        client_id,
                        {"type": "step_update", **step_data},
                    )

                result = await execute_pipeline(nodes, edges, on_step=on_step)

                await manager.send_to_client(
                    client_id,
                    {"type": "execution_complete", **result},
                )

            elif msg_type == "ping":
                await manager.send_to_client(
                    client_id,
                    {"type": "pong", "timestamp": message.get("timestamp")},
                )

    except WebSocketDisconnect:
        manager.disconnect(client_id)
    except Exception as exc:
        await manager.send_to_client(
            client_id,
            {"type": "error", "message": str(exc)},
        )
        manager.disconnect(client_id)


@app.get("/")
async def root():
    return {
        "name": "NeuroLab Pipeline Engine",
        "version": "1.0.0",
        "docs": "/docs",
        "websocket": "/ws/{client_id}",
    }
