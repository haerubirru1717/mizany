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
        google: {
          blue: "#4285F4",
          "blue-text": "#1A73E8",
          "blue-hover": "#1557B0",
          "blue-soft": "#E8F0FE",
          "blue-dark": "#8AB4F8",
          red: "#D93025",
          yellow: "#F9AB00",
          green: "#1E8E3E",
          "grey-50": "#F8F9FA",
          "grey-100": "#F1F3F4",
          "grey-200": "#E5E7EB",
          "grey-600": "#5F6368",
          "grey-800": "#202124",
          "grey-850": "#292A2D",
        },
        mizany: {
          blue: "#1A73E8",
          deep: "#1557B0",
          peri: "#E8F0FE",
          ink: "#202124",
          muted: "#5F6368",
          amber: "#B06000",
          teal: "#137333",
          bg: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ['"Google Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        poppins: ['"Google Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        arabic: ['"Noto Naskh Arabic"', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glass: '0 2px 8px rgba(32, 33, 36, 0.04)',
        'glass-sm': '0 1px 4px rgba(32, 33, 36, 0.04)',
        floating: '0 8px 30px rgba(32, 33, 36, 0.10), 0 1px 4px rgba(32, 33, 36, 0.05)',
      },
      borderRadius: {
        'mizany': '16px',
      }
    },
  },
  plugins: [],
}
