import React from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Square,
  Trash2,
  Plus,
  Wifi,
  WifiOff,
  TerminalSquare,
  Settings2,
  Languages,
  Layers,
} from 'lucide-react'
import clsx from 'clsx'
import { useStore, NodeType } from '@/store/useStore'
import { useWebSocket } from '@/hooks/useWebSocket'

interface AddNodeButtonProps {
  type: NodeType
  label: string
  color: string
  icon: React.ReactNode
}

const NODE_BUTTONS: AddNodeButtonProps[] = [
  { type: 'input',     label: 'Input',     color: 'border-neon-cyan/40   text-neon-cyan   hover:border-neon-cyan   hover:bg-neon-cyan/10',   icon: <Layers size={12} /> },
  { type: 'transform', label: 'Transform', color: 'border-neon-purple/40 text-neon-purple hover:border-neon-purple hover:bg-neon-purple/10', icon: <Settings2 size={12} /> },
  { type: 'ai',        label: 'AI Model',  color: 'border-neon-green/40  text-neon-green  hover:border-neon-green  hover:bg-neon-green/10',  icon: <Play size={12} /> },
  { type: 'output',    label: 'Output',    color: 'border-neon-orange/40 text-neon-orange hover:border-neon-orange hover:bg-neon-orange/10', icon: <TerminalSquare size={12} /> },
]

export function Toolbar() {
  const {
    addNode,
    clearCanvas,
    toggleConsole,
    toggleRtl,
    executionState,
    resetExecution,
    nodes,
    edges,
    isConsoleOpen,
    rtlMode,
  } = useStore()

  const { executePipeline, wsConnected } = useWebSocket()

  const isRunning = executionState.status === 'running'

  const handleExecute = () => {
    if (isRunning) {
      resetExecution()
      return
    }
    resetExecution()
    setTimeout(() => {
      const serializedNodes = nodes.map((n) => ({
        id: n.id,
        type: n.type ?? 'input',
        data: n.data.config ?? {},
        position: n.position,
      }))
      const serializedEdges = edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle ?? null,
        targetHandle: e.targetHandle ?? null,
      }))
      executePipeline(serializedNodes, serializedEdges)
    }, 50)
  }

  return (
    <motion.header
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="relative z-50 flex items-center gap-3 px-4 h-14
                 bg-dark-800/90 border-b border-white/5 backdrop-blur-xl"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mr-4">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-neon-cyan">
          <span className="text-dark-900 font-bold text-xs font-mono">NL</span>
        </div>
        <span className="text-white font-bold text-sm tracking-wide font-mono hidden sm:block">
          Neuro<span className="text-neon-cyan">Lab</span>
        </span>
      </div>

      {/* Divider */}
      <div className="h-6 w-px bg-white/10" />

      {/* Add Node Buttons */}
      <div className="flex items-center gap-1.5">
        {NODE_BUTTONS.map(({ type, label, color, icon }) => (
          <motion.button
            key={type}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => addNode(type)}
            className={clsx(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono',
              'transition-all duration-150 font-medium',
              color
            )}
          >
            {icon}
            <span className="hidden md:block">+ {label}</span>
          </motion.button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* WS Status */}
      <div className={clsx(
        'flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-mono border',
        wsConnected
          ? 'text-neon-green border-neon-green/30 bg-neon-green/5'
          : 'text-red-400 border-red-400/30 bg-red-400/5'
      )}>
        {wsConnected ? <Wifi size={11} /> : <WifiOff size={11} />}
        <span className="hidden sm:block">{wsConnected ? 'LIVE' : 'OFFLINE'}</span>
      </div>

      {/* RTL Toggle */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleRtl}
        className={clsx(
          'p-2 rounded-lg border text-[10px] font-mono transition-all',
          rtlMode
            ? 'border-neon-yellow/40 text-neon-yellow bg-neon-yellow/10'
            : 'border-white/10 text-white/40 hover:text-white/70 hover:border-white/20'
        )}
        title="Toggle RTL / Hebrew"
      >
        <Languages size={14} />
      </motion.button>

      {/* Console Toggle */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleConsole}
        className={clsx(
          'p-2 rounded-lg border text-[10px] font-mono transition-all',
          isConsoleOpen
            ? 'border-neon-cyan/40 text-neon-cyan bg-neon-cyan/10'
            : 'border-white/10 text-white/40 hover:text-white/70 hover:border-white/20'
        )}
        title="Toggle Console"
      >
        <TerminalSquare size={14} />
      </motion.button>

      {/* Clear */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={clearCanvas}
        className="p-2 rounded-lg border border-red-400/20 text-red-400/50
                   hover:text-red-400 hover:border-red-400/50 hover:bg-red-400/5
                   transition-all"
        title="Clear Canvas"
      >
        <Trash2 size={14} />
      </motion.button>

      {/* Execute */}
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={handleExecute}
        disabled={nodes.length === 0}
        className={clsx(
          'flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono font-semibold',
          'transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed',
          isRunning
            ? 'bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30'
            : 'bg-neon-cyan/10 border border-neon-cyan/40 text-neon-cyan hover:bg-neon-cyan/20 shadow-neon-cyan'
        )}
      >
        {isRunning ? (
          <>
            <Square size={12} className="animate-pulse" />
            <span>STOP</span>
          </>
        ) : (
          <>
            <Play size={12} fill="currentColor" />
            <span>RUN</span>
          </>
        )}
      </motion.button>
    </motion.header>
  )
}
