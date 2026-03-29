import React from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/store/useStore'
import clsx from 'clsx'

export function StatsBar() {
  const { nodes, edges, executionState, wsConnected } = useStore()

  const completedSteps = Object.values(executionState.steps).filter(
    s => s.status === 'completed'
  ).length

  const stats = [
    { label: 'Nodes',   value: nodes.length,     color: 'text-neon-cyan' },
    { label: 'Edges',   value: edges.length,      color: 'text-neon-purple' },
    { label: 'Steps',   value: completedSteps,    color: 'text-neon-green' },
    {
      label: 'Status',
      value: executionState.status.toUpperCase(),
      color: clsx(
        executionState.status === 'running'   && 'text-yellow-400',
        executionState.status === 'completed' && 'text-neon-green',
        executionState.status === 'error'     && 'text-red-400',
        executionState.status === 'idle'      && 'text-white/30'
      ),
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="absolute bottom-0 left-0 right-0 h-7 z-30
                 bg-dark-900/80 border-t border-white/5 backdrop-blur-md
                 flex items-center px-4 gap-6"
    >
      {stats.map(stat => (
        <div key={stat.label} className="flex items-center gap-1.5">
          <span className="text-[9px] font-mono text-white/25 uppercase tracking-widest">
            {stat.label}
          </span>
          <span className={clsx('text-[10px] font-mono font-semibold', stat.color)}>
            {stat.value}
          </span>
        </div>
      ))}
      <div className="flex-1" />
      <div className={clsx(
        'flex items-center gap-1.5 text-[9px] font-mono',
        wsConnected ? 'text-neon-green/50' : 'text-red-400/50'
      )}>
        <span className={clsx(
          'w-1.5 h-1.5 rounded-full',
          wsConnected ? 'bg-neon-green animate-pulse' : 'bg-red-400'
        )} />
        {wsConnected ? 'WebSocket Live' : 'WebSocket Offline'}
      </div>
      <span className="text-[9px] font-mono text-white/15">
        NeuroLab v1.0 · AI Pipeline Playground
      </span>
    </motion.div>
  )
}
