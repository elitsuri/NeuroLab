import React, { useCallback } from 'react'
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
  Panel,
  EdgeTypes,
  ConnectionMode,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { motion } from 'framer-motion'
import { useStore } from '@/store/useStore'
import { nodeTypes } from '@/nodes'
import { AnimatedEdge } from './AnimatedEdge'

const edgeTypes: EdgeTypes = {
  default: AnimatedEdge,
  animated: AnimatedEdge,
}

function FlowInner() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    executionState,
  } = useStore()

  const { fitView } = useReactFlow()

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      setSelectedNode(node.id)
    },
    [setSelectedNode]
  )

  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [setSelectedNode])

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={onNodeClick}
      onPaneClick={onPaneClick}
      connectionMode={ConnectionMode.Loose}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      defaultEdgeOptions={{ type: 'animated', animated: true }}
      snapToGrid
      snapGrid={[20, 20]}
      className="bg-transparent"
      proOptions={{ hideAttribution: true }}
    >
      {/* Infinite dot grid */}
      <Background
        variant={BackgroundVariant.Dots}
        gap={24}
        size={1}
        color="#1e3248"
      />

      {/* Controls */}
      <Controls
        className="!bg-dark-700/80 !border-white/10 !rounded-xl !overflow-hidden backdrop-blur-md"
        showInteractive={false}
      />

      {/* MiniMap */}
      <MiniMap
        nodeColor={(node) => {
          switch (node.type) {
            case 'input':     return '#00f5ff'
            case 'transform': return '#bf00ff'
            case 'ai':        return '#00ff88'
            case 'output':    return '#ff6b00'
            default:          return '#334155'
          }
        }}
        maskColor="rgba(2, 4, 8, 0.7)"
        className="!bg-dark-700/80 !border-white/10 !rounded-xl backdrop-blur-md"
        style={{ border: '1px solid rgba(255,255,255,0.06)' }}
      />

      {/* Execution status overlay */}
      {executionState.status === 'running' && (
        <Panel position="top-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 bg-dark-700/90 border border-neon-cyan/30 rounded-full px-4 py-2 backdrop-blur-md shadow-neon-cyan"
          >
            <span className="w-2 h-2 rounded-full bg-neon-cyan animate-ping" />
            <span className="text-neon-cyan text-xs font-mono tracking-wider">
              EXECUTING PIPELINE
            </span>
          </motion.div>
        </Panel>
      )}

      {executionState.status === 'completed' && (
        <Panel position="top-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 bg-dark-700/90 border border-neon-green/30 rounded-full px-4 py-2 backdrop-blur-md"
          >
            <span className="w-2 h-2 rounded-full bg-neon-green" />
            <span className="text-neon-green text-xs font-mono tracking-wider">
              PIPELINE COMPLETE — {executionState.total_duration_ms}ms
            </span>
          </motion.div>
        </Panel>
      )}
    </ReactFlow>
  )
}

export function FlowCanvas() {
  return (
    <ReactFlowProvider>
      <FlowInner />
    </ReactFlowProvider>
  )
}
