/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#15C2D5",
        secondary: "#D7F6FF",
        tertiary: "#6D6D6D",
        darkGray: "#4E4E4E"
      }
    }
  }
}