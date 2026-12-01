/** @type {import('tailwindcss').Config} */

// Semantic colors defined as CSS variables in src/index.css, so light/dark is
// switched in one place instead of with `dark:` variants on every element.
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        page: token('page'),
        surface: token('surface'),
        'surface-muted': token('surface-muted'),
        line: token('line'),
        'line-strong': token('line-strong'),
        ink: token('ink'),
        'ink-soft': token('ink-soft'),
        'ink-muted': token('ink-muted'),
        accent: token('accent'),
      },
      backgroundImage: {
        sea: 'linear-gradient(170deg, var(--sea-top) 0%, var(--sea-bottom) 100%)',
        'sea-button': 'linear-gradient(135deg, #06b6d4, #2563eb)',
      },
      boxShadow: {
        card: 'var(--card-shadow)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'slide-up': 'slide-up 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
