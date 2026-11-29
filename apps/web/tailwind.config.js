/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Black + red + white (Netflix style)
        stage: {
          DEFAULT: '#080808', // page background
          raised: '#111111', // sidebars and panels
          overlay: '#171717', // cards
          light: '#F7F6F3',
          'light-raised': '#FFFFFF',
        },
        border: {
          DEFAULT: '#292929',
          strong: '#3A3A3A',
          light: 'rgba(15,17,25,0.08)',
        },
        paper: {
          DEFAULT: '#FFFFFF',
          muted: '#A3A3A3',
          light: '#141416',
          'light-muted': '#6B6B74',
        },
        ember: {
          DEFAULT: '#E50914', // primary red
          hot: '#FF5A62', // lighter red for error text
          dim: '#B20710', // dark red
        },
        pulse: {
          violet: '#B20710',
          pink: '#E50914',
          orange: '#7A050C',
        },
        // Older screens still use these colour names: they now show red tones, so nothing purple is left
        violet: { 200: '#FFB3B7', 300: '#FF8A90', 500: '#E50914' },
        fuchsia: { 500: '#B20710' },
        purple: { 500: '#7A050C' },
        indigo: { 500: '#2B0407' },
      },
      fontFamily: {
        display: ['Inter', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        body: ['Inter', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        // kept as a name so every existing button and tab still works: now a flat red, no gradient
        'ember-gradient': 'linear-gradient(0deg, #E50914, #E50914)',
        'pulse-gradient': 'conic-gradient(from 180deg, #E50914, #B20710, #E50914)',
        'stage-fade': 'linear-gradient(180deg, rgba(8,8,8,0) 0%, #080808 92%)',
      },
      boxShadow: {
        card: '0 8px 24px rgba(0, 0, 0, 0.5)',
        'card-hover': '0 12px 32px rgba(0, 0, 0, 0.6)',
        ember: 'none', // no glow
      },
      keyframes: {
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        riseIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'spin-slow': 'spinSlow 6s linear infinite',
        'rise-in': 'riseIn 0.35s ease both',
      },
      borderRadius: {
        xl2: '1rem',
        poster: '0.5rem',
      },
    },
  },
  plugins: [],
};