/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0d1117',
          card: '#161b22',
          border: '#30363d',
          accent: '#238636',
          profit: '#10b981',
          loss: '#ef4444',
        }
      }
    },
  },
  plugins: [],
}

