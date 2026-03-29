import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import {
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from 'reactflow'

export type NodeType = 'input' | 'transform' | 'ai' | 'output'

export interface NodeData {
  label: string
  type: NodeType
  config: Record<string, unknown>
  result?: unknown
  status?: 'idle' | 'running' | 'completed' | 'error'
  duration_ms?: number
}

export interface LogEntry {
  id: string
  timestamp: Date
  level: 'info' | 'success' | 'error' | 'warn'
  message: string
  nodeId?: string
}

export interface ExecutionState {
  status: 'idle' | 'running' | 'completed' | 'error'
  steps: Record<string, {
    status: string
    result?: unknown
    error?: string
    duration_ms?: number
  }>
  final_output?: unknown
  total_duration_ms?: number
  error?: string
}

interface NeuroLabStore {
  // Graph
  nodes: Node<NodeData>[]
  edges: Edge[]
  selectedNodeId: string | null

  // UI State
  isConfigPanelOpen: boolean
  isConsoleOpen: boolean
  rtlMode: boolean

  // Execution
  executionState: ExecutionState
  logs: LogEntry[]

  // WebSocket
  wsConnected: boolean

  // Actions — Graph
  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (connection: Connection) => void
  addNode: (type: NodeType, position?: { x: number; y: number }) => void
  updateNodeConfig: (nodeId: string, config: Record<string, unknown>) => void
  updateNodeResult: (nodeId: string, result: unknown, status: NodeData['status'], duration_ms?: number) => void
  removeNode: (nodeId: string) => void
  setSelectedNode: (nodeId: string | null) => void
  clearCanvas: () => void

  // Actions — UI
  toggleConfigPanel: () => void
  toggleConsole: () => void
  toggleRtl: () => void

  // Actions — Execution
  setExecutionState: (state: Partial<ExecutionState>) => void
  resetExecution: () => void

  // Actions — Logs
  addLog: (entry: Omit<LogEntry, 'id' | 'timestamp'>) => void
  clearLogs: () => void

  // WebSocket
  setWsConnected: (connected: boolean) => void
}

let nodeCounter = 1

const nodeDefaults: Record<NodeType, Omit<NodeData, 'type'>> = {
  input: {
    label: 'Input Node',
    config: { dataType: 'random', size: 10 },
  },
  transform: {
    label: 'Transform Node',
    config: { operation: 'normalize' },
  },
  ai: {
    label: 'AI Node',
    config: { model: 'classifier' },
  },
  output: {
    label: 'Output Node',
    config: { format: 'json' },
  },
}

export const useStore = create<NeuroLabStore>()(
  subscribeWithSelector((set, get) => ({
    // --- Initial State ---
    nodes: [
      {
        id: 'node-1',
        type: 'input',
        position: { x: 80, y: 200 },
        data: { ...nodeDefaults.input, type: 'input', status: 'idle' },
      },
      {
        id: 'node-2',
        type: 'transform',
        position: { x: 360, y: 200 },
        data: { ...nodeDefaults.transform, type: 'transform', status: 'idle' },
      },
      {
        id: 'node-3',
        type: 'ai',
        position: { x: 640, y: 200 },
        data: { ...nodeDefaults.ai, type: 'ai', status: 'idle' },
      },
      {
        id: 'node-4',
        type: 'output',
        position: { x: 920, y: 200 },
        data: { ...nodeDefaults.output, type: 'output', status: 'idle' },
      },
    ],
    edges: [
      { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true },
      { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true },
      { id: 'e3-4', source: 'node-3', target: 'node-4', animated: true },
    ],
    selectedNodeId: null,
    isConfigPanelOpen: false,
    isConsoleOpen: true,
    rtlMode: false,
    executionState: { status: 'idle', steps: {} },
    logs: [
      {
        id: '0',
        timestamp: new Date(),
        level: 'info',
        message: 'NeuroLab initialized. Ready to execute pipelines.',
      },
    ],
    wsConnected: false,

    // --- Graph Actions ---
    onNodesChange: (changes) =>
      set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) })),

    onEdgesChange: (changes) =>
      set((state) => ({ edges: applyEdgeChanges(changes, state.edges) })),

    onConnect: (connection) =>
      set((state) => ({
        edges: addEdge({ ...connection, animated: true }, state.edges),
      })),

    addNode: (type, position) => {
      nodeCounter++
      const id = `node-${Date.now()}`
      const newNode: Node<NodeData> = {
        id,
        type,
        position: position ?? {
          x: 100 + Math.random() * 400,
          y: 100 + Math.random() * 300,
        },
        data: { ...nodeDefaults[type], type, status: 'idle' },
      }
      set((state) => ({ nodes: [...state.nodes, newNode] }))
      get().addLog({ level: 'info', message: `Added ${type} node (${id})`, nodeId: id })
    },

    updateNodeConfig: (nodeId, config) =>
      set((state) => ({
        nodes: state.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, config } } : n
        ),
      })),

    updateNodeResult: (nodeId, result, status, duration_ms) =>
      set((state) => ({
        nodes: state.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, result, status, duration_ms } } : n
        ),
      })),

    removeNode: (nodeId) => {
      set((state) => ({
        nodes: state.nodes.filter((n) => n.id !== nodeId),
        edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
        selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
      }))
      get().addLog({ level: 'warn', message: `Removed node (${nodeId})`, nodeId })
    },

    setSelectedNode: (nodeId) =>
      set({ selectedNodeId: nodeId, isConfigPanelOpen: nodeId !== null }),

    clearCanvas: () => {
      set({ nodes: [], edges: [], selectedNodeId: null, isConfigPanelOpen: false })
      get().addLog({ level: 'warn', message: 'Canvas cleared.' })
    },

    // --- UI Actions ---
    toggleConfigPanel: () => set((state) => ({ isConfigPanelOpen: !state.isConfigPanelOpen })),
    toggleConsole: () => set((state) => ({ isConsoleOpen: !state.isConsoleOpen })),
    toggleRtl: () => set((state) => ({ rtlMode: !state.rtlMode })),

    // --- Execution ---
    setExecutionState: (partial) =>
      set((state) => ({ executionState: { ...state.executionState, ...partial } })),

    resetExecution: () => {
      set((state) => ({
        executionState: { status: 'idle', steps: {} },
        nodes: state.nodes.map((n) => ({ ...n, data: { ...n.data, status: 'idle', result: undefined } })),
      }))
    },

    // --- Logs ---
    addLog: (entry) =>
      set((state) => ({
        logs: [
          ...state.logs.slice(-199),
          { ...entry, id: `${Date.now()}-${Math.random()}`, timestamp: new Date() },
        ],
      })),

    clearLogs: () => set({ logs: [] }),

    // --- WebSocket ---
    setWsConnected: (connected) => set({ wsConnected: connected }),
  }))
)
