/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
      },
      colors: {
        primary: "#FFFFFF",
        secondary: "#F7F9FC",
        accent: "#022B61",
        accentHover: "#4959B3",
        textPrimary: "#1A202C",
        textSecondary: "#4A5568",
        hover: "#EDF2F7",
        border: "#E2E8F0",
        iconBg: "#022B61",
        tooltipBg: "#2D3748",
      },
    },
  },
  plugins: [],
};
