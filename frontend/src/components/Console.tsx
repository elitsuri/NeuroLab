import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TerminalSquare, Trash2, ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import { useStore, LogEntry } from '@/store/useStore'

const LEVEL_STYLES: Record<string, string> = {
  info:    'text-white/50',
  success: 'text-neon-green',
  error:   'text-red-400',
  warn:    'text-neon-yellow',
}

const LEVEL_BADGE: Record<string, string> = {
  info:    'text-white/30',
  success: 'text-neon-green/70',
  error:   'text-red-400/80',
  warn:    'text-yellow-400/70',
}

function LogLine({ entry }: { entry: LogEntry }) {
  const ts = entry.timestamp.toLocaleTimeString('en', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.15 }}
      className={clsx('flex items-start gap-2 font-mono text-[11px] py-0.5', LEVEL_STYLES[entry.level])}
    >
      <span className="text-white/20 flex-shrink-0 select-none">{ts}</span>
      <span className={clsx('flex-shrink-0 uppercase text-[9px] tracking-wider pt-px', LEVEL_BADGE[entry.level])}>
        [{entry.level}]
      </span>
      <span className="flex-1 break-all">{entry.message}</span>
    </motion.div>
  )
}

export function Console() {
  const { logs, clearLogs, isConsoleOpen, toggleConsole } = useStore()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <AnimatePresence>
      {isConsoleOpen && (
        <motion.div
          key="console"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 200, opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="relative z-30 bg-dark-900/95 border-t border-white/5 backdrop-blur-xl overflow-hidden"
        >
          {/* Console Header */}
          <div className="flex items-center justify-between px-4 py-1.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <TerminalSquare size={12} className="text-neon-cyan/60" />
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
                Console
              </span>
              <span className="text-[9px] font-mono text-white/20 ml-1">
                {logs.length} entries
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearLogs}
                className="text-white/20 hover:text-white/60 transition-colors"
                title="Clear Console"
              >
                <Trash2 size={11} />
              </button>
              <button
                onClick={toggleConsole}
                className="text-white/20 hover:text-white/60 transition-colors"
              >
                <ChevronDown size={12} />
              </button>
            </div>
          </div>

          {/* Log Output */}
          <div className="h-[calc(200px-32px)] overflow-y-auto px-4 py-2 space-y-0.5">
            {logs.map((entry) => (
              <LogLine key={entry.id} entry={entry} />
            ))}
            <div ref={bottomRef} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
