/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Yeh zaroori hai taaki Tailwind React files ko read kar sake
  ],
  theme: {
    extend: {
      colors: {
        studioGold: '#D4AF37', // Rupendra ji ke studio ke liye ek premium Gold color palette
      }
    },
  },
  plugins: [],
}