from fastapi import APIRouter
from app.models.pipeline import PipelineRequest, PipelineResult
from app.services.executor import execute_pipeline

router = APIRouter(prefix="/api", tags=["pipeline"])


@router.post("/execute", response_model=PipelineResult)
async def execute(request: PipelineRequest):
    nodes = [n.model_dump() for n in request.nodes]
    edges = [e.model_dump() for e in request.edges]
    result = await execute_pipeline(nodes, edges)
    return PipelineResult(**result)


@router.get("/health")
async def health():
    return {"status": "ok", "service": "NeuroLab Pipeline Engine"}
