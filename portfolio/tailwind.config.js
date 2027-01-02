/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F2EDE3',
        'paper-deep': '#E4DDCF',
        cream: '#FBF8F1',
        ink: '#141414',
        signal: '#E8341C',
        'signal-deep': '#B4230F',
        vermilion: '#F2472D',
      },
      fontFamily: {
        display: ['"Rubik Wet Paint"', 'Impact', 'cursive'],
        script: ['"Mrs Saint Delafield"', '"Caveat"', 'cursive'],
        hand: ['Caveat', 'cursive'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 34px 70px -24px rgba(60, 10, 0, .55), 0 10px 24px -12px rgba(60, 10, 0, .35)',
        lift: '0 18px 34px -14px rgba(40, 10, 0, .4)',
      },
    },
  },
  plugins: [],
}
