/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          base:    'rgb(var(--bg-base)    / <alpha-value>)',
          surface: 'rgb(var(--bg-surface) / <alpha-value>)',
          card:    'rgb(var(--bg-card)    / <alpha-value>)',
          hover:   'rgb(var(--bg-hover)   / <alpha-value>)',
          border:  'rgb(var(--bg-border)  / <alpha-value>)',
        },
        ink: {
          primary:   'rgb(var(--ink-primary)   / <alpha-value>)',
          secondary: 'rgb(var(--ink-secondary) / <alpha-value>)',
          muted:     'rgb(var(--ink-muted)     / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent)       / <alpha-value>)',
          hover:   'rgb(var(--accent-hover) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':  'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
