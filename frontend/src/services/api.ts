const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export interface PipelineNode {
  id: string
  type: string
  data: Record<string, unknown>
  position: { x: number; y: number }
}

export interface PipelineEdge {
  id: string
  source: string
  target: string
  sourceHandle?: string
  targetHandle?: string
}

export interface ExecuteResponse {
  success: boolean
  steps: Array<{
    nodeId: string
    nodeType: string
    status: string
    result?: unknown
    error?: string
    duration_ms?: number
  }>
  final_output?: unknown
  error?: string
  total_duration_ms?: number
}

export async function executePipeline(
  nodes: PipelineNode[],
  edges: PipelineEdge[]
): Promise<ExecuteResponse> {
  const res = await fetch(`${BASE_URL}/api/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodes, edges }),
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${await res.text()}`)
  }
  return res.json()
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/api/health`)
    return res.ok
  } catch {
    return false
  }
}
