/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f0f0f7',
          100: '#e0e0ef',
          200: '#c1c1df',
          300: '#9292c5',
          400: '#6464ab',
          500: '#4a4a9c',
          600: '#3a3a7c',
          700: '#2a2a5c',
          800: '#1a1a3c',
          900: '#0d0d1f',
          950: '#06060f',
        },
        ember: {
          400: '#f97316',
          500: '#ea580c',
          600: '#c2410c',
        },
        jade: {
          400: '#34d399',
          500: '#10b981',
        },
      },
      fontFamily: {
        display: ['"Space Mono"', 'monospace'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
        'thinking': 'thinking 1.4s ease-in-out infinite',
      },
      keyframes: {
        slideUp: {
          from: { transform: 'translateY(12px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        thinking: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
