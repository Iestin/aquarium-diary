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
    },
  },
  plugins: [],
};
