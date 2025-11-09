/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark theme
        dark: {
          bg: '#1a1a1a',
          widget: '#2d2d2d',
          border: '#404040',
          text: '#ffffff',
          'text-secondary': '#a0a0a0',
        },
        // Light theme
        light: {
          bg: '#ffffff',
          widget: '#f5f5f5',
          border: '#e0e0e0',
          text: '#1a1a1a',
          'text-secondary': '#666666',
        },
        // Accent
        accent: '#3b82f6',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
