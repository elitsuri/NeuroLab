import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronRight, Trash2 } from 'lucide-react'
import clsx from 'clsx'
import { useStore } from '@/store/useStore'

// ---- Config field definitions per node type ---- //
const INPUT_CONFIGS = {
  dataType: {
    label: 'Data Type',
    type: 'select',
    options: ['random', 'sequence', 'text', 'custom'],
  },
  size: { label: 'Array Size', type: 'number', min: 1, max: 1000, step: 1 },
  value: { label: 'Custom Value', type: 'text' },
}

const TRANSFORM_CONFIGS = {
  operation: {
    label: 'Operation',
    type: 'select',
    options: ['normalize', 'scale', 'filter', 'sort', 'reverse', 'stats', 'uppercase', 'lowercase', 'word_count'],
  },
  factor:    { label: 'Scale Factor', type: 'number', min: 0.01, max: 100, step: 0.1 },
  threshold: { label: 'Filter Threshold', type: 'number', min: 0, max: 1, step: 0.01 },
}

const AI_CONFIGS = {
  model: {
    label: 'AI Model',
    type: 'select',
    options: ['classifier', 'regressor', 'anomaly', 'nlp', 'cluster'],
  },
}

const OUTPUT_CONFIGS = {
  format: {
    label: 'Output Format',
    type: 'select',
    options: ['json', 'summary', 'chart_data'],
  },
}

const CONFIG_MAP: Record<string, Record<string, { label: string; type: string; options?: string[]; min?: number; max?: number; step?: number }>> = {
  input:     INPUT_CONFIGS,
  transform: TRANSFORM_CONFIGS,
  ai:        AI_CONFIGS,
  output:    OUTPUT_CONFIGS,
}

const ACCENT_MAP: Record<string, { title: string; border: string; text: string; inputBorder: string }> = {
  input:     { title: 'Input Node',     border: 'border-neon-cyan/30',   text: 'text-neon-cyan',   inputBorder: 'border-neon-cyan/30   focus:border-neon-cyan' },
  transform: { title: 'Transform Node', border: 'border-neon-purple/30', text: 'text-neon-purple', inputBorder: 'border-neon-purple/30 focus:border-neon-purple' },
  ai:        { title: 'AI Node',        border: 'border-neon-green/30',  text: 'text-neon-green',  inputBorder: 'border-neon-green/30  focus:border-neon-green' },
  output:    { title: 'Output Node',    border: 'border-neon-orange/30', text: 'text-neon-orange', inputBorder: 'border-neon-orange/30 focus:border-neon-orange' },
}

export function ConfigPanel() {
  const {
    nodes,
    selectedNodeId,
    setSelectedNode,
    isConfigPanelOpen,
    updateNodeConfig,
    removeNode,
    executionState,
  } = useStore()

  const selectedNode = nodes.find((n) => n.id === selectedNodeId)
  const nodeType = selectedNode?.type ?? 'input'
  const accent = ACCENT_MAP[nodeType] ?? ACCENT_MAP.input
  const configDefs = CONFIG_MAP[nodeType] ?? {}
  const currentConfig = selectedNode?.data.config ?? {}

  const handleChange = (key: string, value: unknown) => {
    if (!selectedNodeId) return
    updateNodeConfig(selectedNodeId, { ...currentConfig, [key]: value })
  }

  const stepResult = selectedNodeId ? executionState.steps[selectedNodeId] : null

  return (
    <AnimatePresence>
      {isConfigPanelOpen && selectedNode && (
        <motion.aside
          key="config-panel"
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className={clsx(
            'absolute right-0 top-0 bottom-0 w-72 z-40',
            'bg-dark-800/95 backdrop-blur-xl',
            'border-l border-white/5 flex flex-col'
          )}
        >
          {/* Header */}
          <div className={clsx('flex items-center justify-between px-4 py-3 border-b border-white/5')}>
            <div>
              <p className={clsx('text-xs font-mono font-bold uppercase tracking-widest', accent.text)}>
                {accent.title}
              </p>
              <p className="text-white/30 text-[10px] font-mono mt-0.5 truncate">{selectedNode.id}</p>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-white/30 hover:text-white/80 transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          {/* Config Fields */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            <p className="text-white/30 text-[10px] uppercase tracking-widest font-mono">Configuration</p>

            {Object.entries(configDefs).map(([key, def]) => {
              // Show factor/threshold/value only when relevant
              if (key === 'factor' && currentConfig.operation !== 'scale') return null
              if (key === 'threshold' && currentConfig.operation !== 'filter') return null
              if (key === 'value' && currentConfig.dataType !== 'custom') return null
              if (key === 'size' && ['text', 'custom'].includes(currentConfig.dataType as string)) return null

              return (
                <div key={key}>
                  <label className="block text-[10px] text-white/40 font-mono mb-1.5 uppercase tracking-wider">
                    {def.label}
                  </label>
                  {def.type === 'select' ? (
                    <select
                      value={(currentConfig[key] as string) ?? def.options?.[0]}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className={clsx(
                        'w-full bg-dark-700 border rounded-lg px-3 py-2',
                        'text-white/80 text-xs font-mono appearance-none',
                        'transition-colors focus:outline-none',
                        accent.inputBorder
                      )}
                    >
                      {def.options?.map((opt) => (
                        <option key={opt} value={opt} className="bg-dark-700">
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : def.type === 'number' ? (
                    <input
                      type="number"
                      value={(currentConfig[key] as number) ?? def.min ?? 0}
                      min={def.min}
                      max={def.max}
                      step={def.step}
                      onChange={(e) => handleChange(key, parseFloat(e.target.value))}
                      className={clsx(
                        'w-full bg-dark-700 border rounded-lg px-3 py-2',
                        'text-white/80 text-xs font-mono',
                        'transition-colors focus:outline-none',
                        accent.inputBorder
                      )}
                    />
                  ) : (
                    <input
                      type="text"
                      value={(currentConfig[key] as string) ?? ''}
                      onChange={(e) => handleChange(key, e.target.value)}
                      placeholder="Enter value..."
                      className={clsx(
                        'w-full bg-dark-700 border rounded-lg px-3 py-2',
                        'text-white/80 text-xs font-mono placeholder-white/20',
                        'transition-colors focus:outline-none',
                        accent.inputBorder
                      )}
                    />
                  )}
                </div>
              )
            })}

            {/* Execution Result */}
            {stepResult && (
              <div className="mt-4">
                <p className="text-white/30 text-[10px] uppercase tracking-widest font-mono mb-2">
                  Last Result
                </p>
                <div className={clsx(
                  'rounded-xl border p-3 bg-dark-700/60',
                  stepResult.status === 'completed' ? 'border-neon-green/20' : 'border-red-400/20'
                )}>
                  <div className={clsx(
                    'text-[10px] font-mono uppercase tracking-widest mb-1.5',
                    stepResult.status === 'completed' ? 'text-neon-green' : 'text-red-400'
                  )}>
                    {stepResult.status}
                    {stepResult.duration_ms && ` · ${stepResult.duration_ms}ms`}
                  </div>
                  {stepResult.error ? (
                    <p className="text-red-300 text-[10px] font-mono">{stepResult.error}</p>
                  ) : (
                    <pre className="text-white/60 text-[10px] font-mono whitespace-pre-wrap break-all max-h-48 overflow-y-auto">
                      {JSON.stringify(stepResult.result, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-white/5">
            <button
              onClick={() => {
                if (selectedNodeId) {
                  removeNode(selectedNodeId)
                }
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2
                         rounded-lg border border-red-400/20 text-red-400/60
                         hover:text-red-400 hover:border-red-400/50 hover:bg-red-400/5
                         text-xs font-mono transition-all"
            >
              <Trash2 size={11} />
              Delete Node
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
