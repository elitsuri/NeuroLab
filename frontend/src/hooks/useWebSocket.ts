import { useEffect, useRef, useCallback } from 'react'
import { useStore } from '@/store/useStore'

const WS_BASE = import.meta.env.VITE_WS_URL ?? 'ws://localhost:8000'
const CLIENT_ID = `neurolab-${Math.random().toString(36).slice(2)}`

type WsMessage = Record<string, unknown>

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)

  const {
    setWsConnected,
    setExecutionState,
    updateNodeResult,
    addLog,
  } = useStore()

  const handleMessage = useCallback(
    (msg: WsMessage) => {
      const type = msg.type as string

      switch (type) {
        case 'execution_started':
          setExecutionState({ status: 'running' })
          addLog({ level: 'info', message: String(msg.message ?? 'Pipeline started') })
          break

        case 'step_update': {
          const nodeId = msg.nodeId as string
          const event = msg.event as string
          const status = msg.status as string

          if (event === 'step_start') {
            updateNodeResult(nodeId, undefined, 'running')
            addLog({ level: 'info', message: `▶ Executing ${msg.nodeType} (${nodeId})`, nodeId })
          } else if (event === 'step_complete') {
            updateNodeResult(nodeId, msg.result, 'completed', msg.duration_ms as number)
            setExecutionState({
              steps: {
                ...useStore.getState().executionState.steps,
                [nodeId]: { status: 'completed', result: msg.result, duration_ms: msg.duration_ms as number },
              },
            })
            addLog({
              level: 'success',
              message: `✓ ${msg.nodeType} (${nodeId}) completed in ${msg.duration_ms}ms`,
              nodeId,
            })
          } else if (event === 'step_error') {
            updateNodeResult(nodeId, undefined, 'error')
            addLog({ level: 'error', message: `✗ ${msg.nodeType} (${nodeId}): ${msg.error}`, nodeId })
          }
          break
        }

        case 'execution_complete':
          setExecutionState({
            status: msg.success ? 'completed' : 'error',
            final_output: msg.final_output,
            total_duration_ms: msg.total_duration_ms as number,
            error: msg.error as string | undefined,
          })
          addLog({
            level: msg.success ? 'success' : 'error',
            message: `Pipeline ${msg.success ? 'completed' : 'failed'} in ${msg.total_duration_ms}ms`,
          })
          break

        case 'error':
          addLog({ level: 'error', message: `WebSocket error: ${msg.message}` })
          break

        case 'pong':
          break

        default:
          break
      }
    },
    [setExecutionState, updateNodeResult, addLog, setWsConnected]
  )

  const connect = useCallback(() => {
    if (!mountedRef.current) return
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    const ws = new WebSocket(`${WS_BASE}/ws/${CLIENT_ID}`)
    wsRef.current = ws

    ws.onopen = () => {
      if (!mountedRef.current) return
      setWsConnected(true)
      addLog({ level: 'success', message: 'WebSocket connected to NeuroLab backend' })
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        handleMessage(data)
      } catch {
        // ignore malformed
      }
    }

    ws.onclose = () => {
      setWsConnected(false)
      if (mountedRef.current) {
        addLog({ level: 'warn', message: 'WebSocket disconnected. Reconnecting in 3s...' })
        reconnectTimer.current = setTimeout(connect, 3000)
      }
    }

    ws.onerror = () => {
      addLog({ level: 'error', message: 'WebSocket connection error.' })
    }
  }, [handleMessage, setWsConnected, addLog])

  const send = useCallback((data: WsMessage) => {
    const ws = wsRef.current
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data))
      return true
    }
    return false
  }, [])

  const executePipeline = useCallback(
    (nodes: unknown[], edges: unknown[]) => {
      return send({ type: 'execute_pipeline', nodes, edges })
    },
    [send]
  )

  useEffect(() => {
    mountedRef.current = true
    connect()
    return () => {
      mountedRef.current = false
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  return { send, executePipeline, wsConnected: useStore((s) => s.wsConnected) }
}
