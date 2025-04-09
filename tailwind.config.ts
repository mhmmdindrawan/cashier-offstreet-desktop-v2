import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      colors: {
        primary: "#FFA53B",
        secondary: "#B1B1B1",
        success: "#5BFD99",
        info: "#2A50D9",
        danger: "#F90E68",
        dark: {
          100: "#545463",
          200: "#232334",
          300: "#0D0D1D",
        },
        aubergine: {
          50: "#ADADCF",
          75: "#535C91",
          100: "#2D2D67",
          200: "#222251",
          300: "#1C1C49",
          400: "#1B1B3C",
          500: "#1B1A55",
          900: "#02022C",
        },
        "pws-blue": {
          light: "#ADADCF",
          base: "#2A50D9",
        },
        "pws-red": {
          base: "#F90E68",
        },
      },
    },
  },
  // plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
