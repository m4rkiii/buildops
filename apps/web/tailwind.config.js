/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        beige: {
          50: '#FCF9F4',
          100: '#F6F0E6',
          200: '#EDE3D2',
          300: '#DFD1BC',
          400: '#CBB89D',
        },
        brown: {
          50: '#F7F2EE',
          100: '#EAE0D6',
          200: '#D4C0AE',
          300: '#B5967B',
          400: '#8F6D52',
          500: '#74523A',
          600: '#5C3D28',
          700: '#4A2F1D',
          800: '#3B2314',
          900: '#26160C',
        },
        brand: {
          50: '#FCF9F4',
          100: '#F6F0E6',
          500: '#74523A',
          600: '#5C3D28',
          900: '#3B2314',
        },
        slate: {
          850: '#3B2314',
          900: '#26160C',
          950: '#1B0F08',
        }
      }
    },
  },
  plugins: [],
}
