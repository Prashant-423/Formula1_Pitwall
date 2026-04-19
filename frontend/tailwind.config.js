// =============================================================================
// PITWALL — Tailwind CSS Configuration
// =============================================================================
// Extends Tailwind's default theme with @prashantonf1 brand colours and fonts.
// After this, you can use classes like:
//   bg-brand-bg, text-brand-green, text-brand-yellow, border-brand-red
//   font-f1 (Formula 1 font)
//
// BUILT IN: Week 1, Day 1
// =============================================================================

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./src/context/**/*.{js,jsx}",
    "./src/components/views/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand': {
          'bg':       '#09110D',
          'green':    '#00D9A3',
          'yellow':   '#f0e04e',
          'red':      '#ff4444',
          'gap':      '#00FF87',
          'teammate': '#dd44ff',
          'panel':    '#0f1f18',  // slightly lighter than bg for panel cards
          'border':   '#1a3329',  // subtle panel borders
        },
      },
      fontFamily: {
        'f1': ['Formula1', 'sans-serif'],
      },
      // [ Additional theme extensions go here ]
    },
  },
  plugins: [],
}
