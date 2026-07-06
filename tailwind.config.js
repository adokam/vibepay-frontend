/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        green: {
          DEFAULT: "#008751",
          light: "#E8F5EE",
          dark: "#00603a",
        },
        orange: {
          DEFAULT: "#FF9F1C",
          light: "#FFF1E0",
          dark: "#e88e0f",
        },
        dark: "#0A1428",
        light: "#F8F9FA",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
