/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan:    '#00f5ff',
          purple:  '#bf00ff',
          green:   '#00ff88',
          orange:  '#ff6b00',
          pink:    '#ff0099',
          yellow:  '#ffe500',
        },
        dark: {
          900: '#020408',
          800: '#060c14',
          700: '#0a1520',
          600: '#0f1e2e',
          500: '#152438',
          400: '#1e3248',
        },
      },
      fontFamily: {
        mono:  ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans:  ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon-cyan':   '0 0 8px #00f5ff, 0 0 20px #00f5ff40',
        'neon-purple': '0 0 8px #bf00ff, 0 0 20px #bf00ff40',
        'neon-green':  '0 0 8px #00ff88, 0 0 20px #00ff8840',
        'neon-orange': '0 0 8px #ff6b00, 0 0 20px #ff6b0040',
        'neon-pink':   '0 0 8px #ff0099, 0 0 20px #ff009940',
        glass:         '0 8px 32px rgba(0,0,0,0.4)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-neon':   'pulse-neon 2s ease-in-out infinite',
        'flow-edge':    'flow-edge 2s linear infinite',
        'spin-slow':    'spin 4s linear infinite',
        'glow-pulse':   'glow-pulse 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.5' },
        },
        'flow-edge': {
          '0%':   { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 8px #00f5ff, 0 0 20px #00f5ff40' },
          '50%':      { boxShadow: '0 0 16px #00f5ff, 0 0 40px #00f5ff80' },
        },
      },
    },
  },
  plugins: [],
}
