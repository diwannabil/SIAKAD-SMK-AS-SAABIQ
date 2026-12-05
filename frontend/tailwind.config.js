/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#FEFCE8',
          100: '#FEF9C3',
          200: '#FEF08A',
          300: '#FDE047',
          400: '#FACC15',
          500: '#EAB308',
          600: '#CA8A04',
          700: '#A16207',
          800: '#854D0E',
          900: '#713F12',
        },
        ink: {
          50: '#F7F7F8',
          100: '#EDEDEF',
          200: '#D9D9DE',
          300: '#B4B4BC',
          400: '#85858F',
          500: '#62626B',
          600: '#47474F',
          700: '#33333A',
          800: '#232328',
          900: '#161619',
          950: '#0A0A0C',
        },
        cream: '#FAF8F2',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(10,10,12,.04), 0 12px 32px -14px rgba(10,10,12,.18)',
        lift: '0 2px 4px rgba(10,10,12,.04), 0 20px 40px -18px rgba(10,10,12,.25)',
        gold: '0 12px 30px -12px rgba(234,179,8,.55)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        toastIn: {
          '0%': { opacity: '0', transform: 'translateX(14px) scale(.98)' },
          '100%': { opacity: '1', transform: 'translateX(0) scale(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        floatSlow: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp .45s cubic-bezier(.16,1,.3,1) both',
        'toast-in': 'toastIn .25s ease-out both',
        'fade-in': 'fadeIn .2s ease-out both',
        'float-slow': 'floatSlow 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
