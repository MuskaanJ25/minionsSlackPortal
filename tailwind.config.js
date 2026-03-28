/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        banana: {
          50: '#fffdee',
          100: '#fff8cc',
          200: '#ffef9f',
          300: '#ffe67a',
          500: '#facc15',
          600: '#eab308',
        },
        denim: {
          50: '#f1f6ff',
          100: '#ddeafe',
          300: '#95b7fb',
          500: '#3564c8',
          600: '#2b53a7',
          700: '#234489',
          900: '#142647',
        },
        overall: {
          100: '#dce7ff',
          400: '#4b6396',
          500: '#364f83',
          700: '#1f3257',
          900: '#121f38',
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(17, 24, 39, 0.14)',
      },
    },
  },
  plugins: [],
}
