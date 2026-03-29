import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

import { Toolbar }     from '@/components/Toolbar'
import { ConfigPanel } from '@/components/ConfigPanel'
import { Console }     from '@/components/Console'
import { OutputPanel } from '@/components/OutputPanel'
import { NodePalette } from '@/components/NodePalette'
import { StatsBar }    from '@/components/StatsBar'
import { FlowCanvas }  from '@/canvas/FlowCanvas'
import { useStore }    from '@/store/useStore'
import { useWebSocket } from '@/hooks/useWebSocket'

/* Ambient glow orbs for the futuristic background */
function AmbientOrbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full
                      bg-neon-cyan/5 blur-[80px] animate-spin-slow" />
      <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full
                      bg-neon-purple/5 blur-[80px]" />
      <div className="absolute bottom-20 left-1/4 w-72 h-72 rounded-full
                      bg-neon-green/4 blur-[100px]" />
    </div>
  )
}

/* Splash screen shown on first load */
function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1800)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center
                 bg-dark-900"
    >
      {/* Logo */}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        className="flex flex-col items-center gap-4"
      >
        {/* Animated hex logo */}
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br
                          from-neon-cyan to-neon-purple shadow-neon-cyan
                          animate-glow-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-dark-900 font-bold text-2xl font-mono">NL</span>
          </div>
          {/* Orbit ring */}
          <div className="absolute -inset-3 rounded-full border border-neon-cyan/20
                          animate-spin-slow" />
        </div>

        <div className="text-center">
          <h1 className="text-3xl font-bold font-mono tracking-tight">
            <span className="text-white">Neuro</span>
            <span className="text-neon-cyan glow-cyan">Lab</span>
          </h1>
          <p className="text-white/30 text-sm font-mono mt-1 tracking-widest uppercase">
            Interactive AI Pipeline Playground
          </p>
        </div>

        {/* Loading bar */}
        <div className="w-48 h-0.5 bg-white/10 rounded-full overflow-hidden mt-4">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full"
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function App() {
  const [splashDone, setSplashDone] = React.useState(false)
  const { rtlMode, isConsoleOpen } = useStore()

  // Initialise WebSocket connection (hook also handles reconnection)
  useWebSocket()

  return (
    <div
      dir={rtlMode ? 'rtl' : 'ltr'}
      className={clsx(
        'h-screen w-screen flex flex-col overflow-hidden',
        'bg-dark-900 text-white',
        'grid-bg'
      )}
    >
      <AnimatePresence>{!splashDone && <Splash onDone={() => setSplashDone(true)} />}</AnimatePresence>

      <AmbientOrbs />

      {/* ── Top Toolbar ────────────────────────── */}
      <Toolbar />

      {/* ── Main area: canvas + side panels ────── */}
      <div className="relative flex-1 overflow-hidden">
        {/* Flow Canvas (fills available space) */}
        <FlowCanvas />

        {/* Left: Node Palette */}
        <NodePalette />

        {/* Right: Config Panel */}
        <ConfigPanel />

        {/* Floating Output Panel (bottom-right, above console) */}
        <OutputPanel />
      </div>

      {/* ── Bottom Console ──────────────────────── */}
      <Console />

      {/* ── Status Bar ─────────────────────────── */}
      <div className="relative">
        <StatsBar />
      </div>
    </div>
  )
}
