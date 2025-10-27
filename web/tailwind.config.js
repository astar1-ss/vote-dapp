/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1d4ed8',
          foreground: '#f8fafc',
        },
        accent: {
          DEFAULT: '#9333ea',
          foreground: '#fdf4ff',
        },
      },
    },
  },
  plugins: [],
}
