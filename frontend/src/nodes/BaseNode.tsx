import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { motion } from 'framer-motion'
import { X, Settings } from 'lucide-react'
import clsx from 'clsx'
import { NodeData, useStore } from '@/store/useStore'

interface BaseNodeProps extends NodeProps<NodeData> {
  icon: React.ReactNode
  accentColor: string        // Tailwind color key, e.g. "cyan" "purple" "green" "orange"
  hasInput?: boolean
  hasOutput?: boolean
  children?: React.ReactNode
}

const accentMap: Record<string, {
  border: string
  shadow: string
  handle: string
  badge: string
  ring: string
  glow: string
}> = {
  cyan: {
    border:  'border-neon-cyan/40 hover:border-neon-cyan',
    shadow:  'shadow-neon-cyan',
    handle:  'bg-neon-cyan border-neon-cyan',
    badge:   'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/30',
    ring:    'ring-neon-cyan/60',
    glow:    '[box-shadow:0_0_24px_#00f5ff40,0_0_8px_#00f5ff80]',
  },
  purple: {
    border:  'border-neon-purple/40 hover:border-neon-purple',
    shadow:  'shadow-neon-purple',
    handle:  'bg-neon-purple border-neon-purple',
    badge:   'bg-neon-purple/10 text-neon-purple border-neon-purple/30',
    ring:    'ring-neon-purple/60',
    glow:    '[box-shadow:0_0_24px_#bf00ff40,0_0_8px_#bf00ff80]',
  },
  green: {
    border:  'border-neon-green/40 hover:border-neon-green',
    shadow:  'shadow-neon-green',
    handle:  'bg-neon-green border-neon-green',
    badge:   'bg-neon-green/10 text-neon-green border-neon-green/30',
    ring:    'ring-neon-green/60',
    glow:    '[box-shadow:0_0_24px_#00ff8840,0_0_8px_#00ff8880]',
  },
  orange: {
    border:  'border-neon-orange/40 hover:border-neon-orange',
    shadow:  'shadow-neon-orange',
    handle:  'bg-neon-orange border-neon-orange',
    badge:   'bg-neon-orange/10 text-neon-orange border-neon-orange/30',
    ring:    'ring-neon-orange/60',
    glow:    '[box-shadow:0_0_24px_#ff6b0040,0_0_8px_#ff6b0080]',
  },
}

const statusColors: Record<string, string> = {
  idle:      'bg-gray-500',
  running:   'bg-yellow-400 animate-pulse',
  completed: 'bg-neon-green',
  error:     'bg-red-500',
}

export function BaseNode({
  id,
  data,
  selected,
  icon,
  accentColor,
  hasInput = true,
  hasOutput = true,
  children,
}: BaseNodeProps) {
  const accent = accentMap[accentColor] ?? accentMap.cyan
  const { setSelectedNode, removeNode } = useStore()
  const status = data.status ?? 'idle'

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={clsx(
        'relative min-w-[200px] rounded-xl border backdrop-blur-md',
        'bg-dark-700/80 transition-all duration-200 cursor-pointer',
        accent.border,
        selected && [accent.ring, accent.glow, 'ring-2'],
        status === 'running' && 'animate-pulse-neon'
      )}
    >
      {/* Animated top border gradient */}
      <div
        className={clsx(
          'absolute top-0 left-0 right-0 h-[2px] rounded-t-xl',
          selected ? 'opacity-100' : 'opacity-50'
        )}
        style={{
          background: `linear-gradient(90deg, transparent, ${
            accentColor === 'cyan'   ? '#00f5ff' :
            accentColor === 'purple' ? '#bf00ff' :
            accentColor === 'green'  ? '#00ff88' : '#ff6b00'
          }, transparent)`,
        }}
      />

      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className={clsx('text-sm', accent.badge.split(' ').filter(c => c.includes('text')).join(' '))}>
          {icon}
        </span>
        <span className="text-white/90 text-xs font-semibold tracking-wide flex-1 truncate font-mono">
          {data.label}
        </span>

        {/* Status dot */}
        <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', statusColors[status])} />

        {/* Actions */}
        <div className="flex gap-1 ml-1">
          <button
            className="text-white/30 hover:text-white/80 transition-colors"
            onClick={(e) => { e.stopPropagation(); setSelectedNode(id) }}
          >
            <Settings size={11} />
          </button>
          <button
            className="text-white/30 hover:text-red-400 transition-colors"
            onClick={(e) => { e.stopPropagation(); removeNode(id) }}
          >
            <X size={11} />
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/5 mx-3" />

      {/* Content */}
      <div className="px-3 py-2">
        {children}
      </div>

      {/* Result Preview */}
      {data.result !== undefined && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mx-3 mb-2 mt-1"
        >
          <div className={clsx(
            'rounded-lg border px-2 py-1.5 text-[10px] font-mono',
            accent.badge
          )}>
            <div className="text-white/40 text-[9px] mb-0.5 uppercase tracking-widest">Output</div>
            <div className="truncate max-w-[180px] text-current">
              {typeof data.result === 'object'
                ? JSON.stringify(data.result).slice(0, 60) + '…'
                : String(data.result).slice(0, 60)}
            </div>
            {data.duration_ms && (
              <div className="text-white/30 text-[9px] mt-0.5">{data.duration_ms}ms</div>
            )}
          </div>
        </motion.div>
      )}

      {/* Input handle */}
      {hasInput && (
        <Handle
          type="target"
          position={Position.Left}
          className={clsx(
            '!w-3 !h-3 !rounded-full !border-2',
            accent.handle
          )}
        />
      )}

      {/* Output handle */}
      {hasOutput && (
        <Handle
          type="source"
          position={Position.Right}
          className={clsx(
            '!w-3 !h-3 !rounded-full !border-2',
            accent.handle
          )}
        />
      )}
    </motion.div>
  )
}
