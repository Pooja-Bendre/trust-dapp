/** @type {import('tailwindcss'.Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '2rem',
        lg: '4rem',
        xl: '5rem',
        '2xl': '6rem',
      },
    },
    extend: {
      fontFamily: {
        'playfair': ['"Playfair Display"', 'serif'],
        'sans': ['"DM Sans"', 'sans-serif'],
        'mono': ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        white: '#FFFFFF',
        'off-white': 'var(--off-white)',
        cream: 'var(--cream)',
        black: '#0A0A0A',
        charcoal: '#1A1A2E',
        gold: {
          DEFAULT: '#D4AF37',
          light: '#F0D060',
          dark: '#A8860A',
          hover: '#C39D2C',
        },
        emerald: {
          DEFAULT: '#10B981',
          dark: '#059669',
        },
        ruby: {
          DEFAULT: '#EF4444',
          dark: '#DC2626',
        },
        sapphire: {
          DEFAULT: '#3B82F6',
          dark: '#2563EB',
        },
        amber: {
          DEFAULT: '#F59E0B',
          dark: '#D97706',
        },
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
        border: 'var(--border)',
      },
      backgroundColor: {
        'off-white': 'var(--off-white)',
        cream: 'var(--cream)',
        charcoal: '#1A1A2E',
      },
      textColor: {
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
      },
      borderColor: {
        border: 'var(--border)',
      },
      boxShadow: {
        'card': '0 4px 24px rgba(0,0,0,0.06)',
        'card-hover': '0 12px 48px rgba(0,0,0,0.12)',
        'gold': '0 4px 24px rgba(212,175,55,0.25)',
      },
      animation: {
        'ticker': 'ticker 30s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
    },
  },
  plugins: [],
}
