/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Rojo perdiz: pico y anillo del ojo de la perdiz roja (icono de la app)
        perdiz: {
          50: '#fdf4f3',
          100: '#fbe5e2',
          200: '#f6cbc5',
          300: '#eda59b',
          400: '#e07462',
          500: '#cd4a39',
          600: '#b5352b',
          700: '#962b23',
          800: '#7b2620',
          900: '#66221d',
        },
      }
    },
  },
  plugins: [],
}
