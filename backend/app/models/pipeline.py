from pydantic import BaseModel
from typing import Any, Dict, List, Optional


class NodeConfig(BaseModel):
    id: str
    type: str  # "input" | "transform" | "ai" | "output"
    data: Dict[str, Any] = {}
    position: Dict[str, float] = {}


class EdgeConfig(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None


class PipelineRequest(BaseModel):
    nodes: List[NodeConfig]
    edges: List[EdgeConfig]


class ExecutionStep(BaseModel):
    nodeId: str
    nodeType: str
    status: str  # "pending" | "running" | "completed" | "error"
    result: Optional[Any] = None
    error: Optional[str] = None
    duration_ms: Optional[float] = None


class PipelineResult(BaseModel):
    success: bool
    steps: List[ExecutionStep]
    final_output: Optional[Any] = None
    error: Optional[str] = None
    total_duration_ms: Optional[float] = None
