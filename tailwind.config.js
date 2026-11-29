/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vapor: {
          bg: '#0c021e',
          deep: '#170536',
          panel: '#1e0842',
          purple: '#9d4edd',
          violet: '#7b2cbf',
          pink: '#ff2a85',
          hotpink: '#ff007f',
          magenta: '#f72585',
          lavender: '#e0aaff',
          cyan: '#00f5d4',
          sun: '#ff6d00',
        }
      },
      fontFamily: {
        arcade: ['"Press Start 2P"', '"Courier New"', 'monospace'],
        retro: ['"VT323"', '"Consolas"', 'monospace'],
        display: ['"Orbitron"', 'sans-serif'],
      },
      boxShadow: {
        'neon-pink': '0 0 10px rgba(255, 42, 133, 0.7), 0 0 25px rgba(255, 42, 133, 0.35)',
        'neon-purple': '0 0 12px rgba(157, 78, 221, 0.7), 0 0 30px rgba(123, 44, 191, 0.4)',
        'crt-inset': 'inset 0 0 40px rgba(0, 0, 0, 0.85), 0 0 25px rgba(255, 42, 133, 0.35)',
      },
      keyframes: {
        gridMove: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 40px' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.97' },
        },
        pulseGlow: {
          '0%, 100%': { filter: 'drop-shadow(0 0 8px rgba(255, 42, 133, 0.85))' },
          '50%': { filter: 'drop-shadow(0 0 16px rgba(224, 170, 255, 0.95))' },
        }
      },
      animation: {
        'grid-scroll': 'gridMove 1.8s linear infinite',
        'crt-flicker': 'flicker 0.15s infinite',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
      }
    },
  },
  plugins: [],
};
