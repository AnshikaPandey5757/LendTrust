/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#000000',
          panel: '#0a0a0f',
          panelLight: '#13131c',
          border: '#1f1f2e',
          primary: '#6366f1', // Indigo
          secondary: '#8b5cf6', // Violet
          accent: '#10b981', // Emerald / Trust
          escrow: '#f59e0b', // Amber / Warning
          danger: '#f43f5e', // Rose / Dispute
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
