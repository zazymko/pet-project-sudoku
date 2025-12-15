/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand accent color
        brand: {
          DEFAULT: '#6366f1', // Indigo 500
          light: '#818cf8', // Indigo 400
          dark: '#4338ca',  // Indigo 700
          text: '#e0e7ff', // Indigo 100
        },
        // Primary UI colors for backgrounds, text, etc.
        ui: {
          background: {
            light: '#f8fafc', // Slate 50
            DEFAULT: '#f1f5f9', // Slate 100
            dark: '#0f172a', // Slate 900
          },
          text: {
            light: '#1e293b', // Slate 800
            DEFAULT: '#334155', // Slate 700
            dark: '#cbd5e1', // Slate 300
          },
          border: {
            light: '#e2e8f0', // Slate 200
            DEFAULT: '#94a3b8', // Slate 400
            dark: '#475569', // Slate 600
          },
        },
        // Semantic colors
        success: {
          DEFAULT: '#22c55e', // Green 500
          dark: '#16a34a', // Green 600
        },
        danger: {
          DEFAULT: '#ef4444', // Red 500
          dark: '#dc2626', // Red 600
        },
        warning: {
          DEFAULT: '#f59e0b', // Amber 500
          dark: '#d97706', // Amber 600
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}