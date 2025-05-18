/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        cloudMove: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(20px)' },
        },
        cloudDrift: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(60px)' },
        },
      },
      animation: {
        cloudMove: 'cloudMove 12s ease-in-out infinite',
        cloudDrift: 'cloudDrift 20s linear infinite',
      },
      fontFamily: {
        rounded: ['Nunito Rounded', 'ui-rounded', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
      },
      colors: {
        latte: {
          base: "#f5e0dc",
          text: "#4c4f69",
          accent: "#d20f39",
          surface: "#eff1f5",
        },
        mocha: {
          base: "#1e1e2e",
          text: "#cdd6f4",
          accent: "#f5e0dc",
          surface: "#313244",
        },
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
        bubble: "0 4px 24px 0 rgba(80, 150, 255, 0.15)",
      },
      zIndex: {
        '-10': '-10',
        '0': '0',
        '10': '10'
      }
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        latte: {
          "base-100": "#f5e0dc",
          "base-content": "#4c4f69",
          "primary": "#d20f39",
          "secondary": "#eff1f5",
        },
        mocha: {
          "base-100": "#1e1e2e",
          "base-content": "#cdd6f4",
          "primary": "#f5e0dc",
          "secondary": "#313244",
        },
      },
      "light",
      "dark"
    ],
  },
}
