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
        bambu: {
          50: '#ecfdf3',
          100: '#d1fae1',
          400: '#34d399',
          500: '#00ae42',
          600: '#009538',
          700: '#047857',
        },
        darkbg: {
          primary: '#0d1117',
          card: '#161b22',
          cardSecondary: '#21262d',
          border: '#30363d',
          textMuted: '#8b949e',
        },
        lightbg: {
          primary: '#f4f6f9',
          card: '#ffffff',
          cardSecondary: '#f8fafc',
          border: '#e2e8f0',
          textMuted: '#64748b',
        }
      },
      boxShadow: {
        'glow-bambu': '0 0 15px rgba(0, 174, 66, 0.35)',
        'glow-card': '0 4px 20px -2px rgba(0, 0, 0, 0.5)',
        'ios': '0 4px 14px 0 rgba(0, 0, 0, 0.08)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
