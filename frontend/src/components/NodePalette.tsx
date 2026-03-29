import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Database, Zap, Brain, Monitor, ChevronLeft, ChevronRight } from 'lucide-react'
import clsx from 'clsx'
import { useStore, NodeType } from '@/store/useStore'

const PALETTE_ITEMS: {
  type: NodeType
  label: string
  description: string
  icon: React.ReactNode
  color: string
  accent: string
}[] = [
  {
    type: 'input',
    label: 'Input',
    description: 'Data source node. Generates random arrays, sequences, or text.',
    icon: <Database size={16} />,
    color: 'border-neon-cyan/30 hover:border-neon-cyan/70',
    accent: 'text-neon-cyan',
  },
  {
    type: 'transform',
    label: 'Transform',
    description: 'Process data: normalize, scale, filter, sort, stats.',
    icon: <Zap size={16} />,
    color: 'border-neon-purple/30 hover:border-neon-purple/70',
    accent: 'text-neon-purple',
  },
  {
    type: 'ai',
    label: 'AI Model',
    description: 'Run ML models: classifier, regressor, anomaly, NLP, cluster.',
    icon: <Brain size={16} />,
    color: 'border-neon-green/30 hover:border-neon-green/70',
    accent: 'text-neon-green',
  },
  {
    type: 'output',
    label: 'Output',
    description: 'Display final pipeline results in JSON, summary, or chart format.',
    icon: <Monitor size={16} />,
    color: 'border-neon-orange/30 hover:border-neon-orange/70',
    accent: 'text-neon-orange',
  },
]

export function NodePalette() {
  const { addNode } = useStore()
  const [open, setOpen] = useState(false)

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 z-40 flex items-center gap-2">
      {/* Toggle */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileTap={{ scale: 0.92 }}
        className={clsx(
          'w-8 h-8 flex items-center justify-center rounded-lg',
          'bg-dark-700/80 border border-white/10 backdrop-blur-md',
          'text-white/40 hover:text-neon-cyan hover:border-neon-cyan/40 transition-all'
        )}
      >
        {open ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="palette"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="bg-dark-800/90 backdrop-blur-xl border border-white/8 rounded-xl p-3 space-y-2 w-52"
          >
            <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest px-1 pb-1">
              Node Palette
            </p>
            {PALETTE_ITEMS.map(item => (
              <motion.button
                key={item.type}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => addNode(item.type)}
                className={clsx(
                  'w-full flex items-start gap-3 p-2.5 rounded-lg border',
                  'bg-dark-700/50 transition-all text-left',
                  item.color
                )}
              >
                <span className={clsx('mt-0.5 flex-shrink-0', item.accent)}>
                  {item.icon}
                </span>
                <div>
                  <p className={clsx('text-xs font-semibold font-mono', item.accent)}>
                    {item.label}
                  </p>
                  <p className="text-[9px] text-white/30 mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
