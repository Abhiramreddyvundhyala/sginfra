/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0B1220',
          soft: '#141B2B',
          line: '#1F2A3D',
        },
        emerald: {
          deep: '#0F3D3A',
          soft: '#15504C',
        },
        gold: {
          DEFAULT: '#B89B5E',
          bright: '#D3BC85',
          dim: '#8F7A48',
        },
        ivory: {
          DEFAULT: '#F7F3EA',
          warm: '#F1EBDD',
        },
        stone: {
          DEFAULT: '#E7E1D3',
          dark: '#D8D0BC',
        },
        charcoal: {
          DEFAULT: '#2A2F3A',
          soft: '#5A6070',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        eyebrow: '0.22em',
      },
      maxWidth: {
        shell: '1280px',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        kenburns: {
          '0%': { transform: 'scale(1.06) translate(0, 0)' },
          '100%': { transform: 'scale(1.16) translate(-1.5%, -1.5%)' },
        },
        scrollcue: {
          '0%, 100%': { transform: 'translateY(0)', opacity: '1' },
          '50%': { transform: 'translateY(10px)', opacity: '0.4' },
        },
      },
      animation: {
        kenburns: 'kenburns 18s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        scrollcue: 'scrollcue 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
