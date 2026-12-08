import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#132b47',
          dark: '#0e2138',
          light: '#1c3956',
          50: '#f2f5f9',
        },
        blue: {
          DEFAULT: '#0d4c92',
          light: '#e8eef7',
          mid: '#3d76b8',
        },
        gold: {
          DEFAULT: '#f9b914',
          soft: '#e5b66d',
          deep: '#94600f',
          50: '#fdf7e8',
        },
        cream: '#f8f6f1',
        ink: '#2b3c52',
        muted: '#56677c',
        line: '#e3e7ec',
        success: '#2f7d5b',
        'success-soft': '#e8f4ee',
        danger: '#b93c32',
        'danger-soft': '#fbeceb',
        warn: '#a95e0a',
        'warn-soft': '#fdf1e3',
      },
      fontFamily: {
        display: ['Poppins', 'Segoe UI', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(19, 43, 71, 0.04), 0 10px 28px -16px rgba(19, 43, 71, 0.22)',
        lift: '0 2px 4px rgba(19, 43, 71, 0.06), 0 18px 40px -20px rgba(19, 43, 71, 0.35)',
        nav: '0 -6px 24px -12px rgba(19, 43, 71, 0.18)',
      },
      borderRadius: {
        '2xl': '1.15rem',
        '3xl': '1.6rem',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'sheet-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
        'slide-in': 'slide-in 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        'sheet-up': 'sheet-up 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-in': 'fade-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
} satisfies Config;