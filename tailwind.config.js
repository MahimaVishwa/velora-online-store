/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        ink: { 50: '#f6f6f7', 100: '#e2e3e7', 200: '#c5c7cf', 300: '#9ea2b0', 400: '#777c8f', 500: '#5c6175', 600: '#484c5e', 700: '#3a3d4c', 800: '#24262f', 900: '#15161c', 950: '#0b0b0f' },
        brand: { 50: '#fff4ef', 100: '#ffe5d9', 200: '#ffc7ad', 300: '#ffa07a', 400: '#ff7a4d', 500: '#f45b2a', 600: '#e0431a', 700: '#ba3216', 800: '#952a19', 900: '#792518' },
        gold: { 400: '#e8c372', 500: '#d4a64a' },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgb(16 17 26 / 0.08), 0 1px 3px rgb(16 17 26 / 0.05)',
        lift: '0 18px 40px -12px rgb(16 17 26 / 0.25)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: 0, transform: 'translateY(16px)' }, '100%': { opacity: 1, transform: 'none' } },
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'scale-in': { '0%': { opacity: 0, transform: 'scale(.95)' }, '100%': { opacity: 1, transform: 'none' } },
        'slide-in': { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'none' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
      animation: {
        'fade-up': 'fade-up .6s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .3s ease both',
        'scale-in': 'scale-in .25s cubic-bezier(.2,.7,.2,1) both',
        'slide-in': 'slide-in .35s cubic-bezier(.2,.7,.2,1) both',
        marquee: 'marquee 30s linear infinite',
        float: 'float 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
