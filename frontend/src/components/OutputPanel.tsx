import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart2, X } from 'lucide-react'
import clsx from 'clsx'
import { useStore } from '@/store/useStore'

function renderValue(value: unknown, depth = 0): React.ReactNode {
  if (value === null || value === undefined)
    return <span className="text-white/30 italic">null</span>

  if (typeof value === 'boolean')
    return <span className="text-neon-purple">{String(value)}</span>

  if (typeof value === 'number')
    return <span className="text-neon-cyan">{value}</span>

  if (typeof value === 'string')
    return <span className="text-neon-green">"{value}"</span>

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-white/40">[]</span>
    const isFlat = value.every(v => typeof v !== 'object')
    if (isFlat && value.length <= 12) {
      return (
        <span>
          <span className="text-white/40">[</span>
          {value.map((v, i) => (
            <span key={i}>
              {renderValue(v, depth + 1)}
              {i < value.length - 1 && <span className="text-white/30">, </span>}
            </span>
          ))}
          <span className="text-white/40">]</span>
        </span>
      )
    }
    return (
      <div className={clsx('ml-3', depth > 0 && 'border-l border-white/10 pl-2')}>
        <span className="text-white/40">Array({value.length})</span>
        {value.slice(0, 20).map((v, i) => (
          <div key={i} className="flex gap-2 items-start">
            <span className="text-white/20 text-[9px] w-5 shrink-0">{i}</span>
            {renderValue(v, depth + 1)}
          </div>
        ))}
        {value.length > 20 && (
          <span className="text-white/30 text-[10px]">…{value.length - 20} more</span>
        )}
      </div>
    )
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    return (
      <div className={clsx('space-y-0.5', depth > 0 && 'ml-3 border-l border-white/10 pl-2')}>
        {entries.map(([k, v]) => (
          <div key={k} className="flex gap-1.5 items-start">
            <span className="text-neon-orange shrink-0">{k}:</span>
            <span>{renderValue(v, depth + 1)}</span>
          </div>
        ))}
      </div>
    )
  }

  return <span className="text-white/70">{String(value)}</span>
}

export function OutputPanel() {
  const { executionState, nodes } = useStore()
  const { status, final_output, total_duration_ms } = executionState

  const show = status === 'completed' || status === 'error'
  const outputNode = nodes.find(n => n.type === 'output')

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="output-panel"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          className={clsx(
            'absolute bottom-[212px] right-4 z-40 w-80',
            'bg-dark-800/95 backdrop-blur-xl rounded-xl border',
            'shadow-[0_8px_40px_rgba(0,0,0,0.6)]',
            status === 'completed' ? 'border-neon-green/20' : 'border-red-400/20'
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <BarChart2
                size={13}
                className={status === 'completed' ? 'text-neon-green' : 'text-red-400'}
              />
              <span className="text-[11px] font-mono font-semibold text-white/70 uppercase tracking-widest">
                Pipeline Output
              </span>
            </div>
            <span
              className={clsx(
                'text-[9px] font-mono uppercase tracking-widest',
                status === 'completed' ? 'text-neon-green' : 'text-red-400'
              )}
            >
              {status === 'completed' ? `✓ ${total_duration_ms}ms` : '✗ FAILED'}
            </span>
          </div>

          {/* Body */}
          <div className="px-4 py-3 max-h-60 overflow-y-auto text-[11px] font-mono">
            {executionState.error ? (
              <p className="text-red-400">{executionState.error}</p>
            ) : final_output !== undefined ? (
              renderValue(final_output)
            ) : (
              <span className="text-white/30 italic">No output</span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
