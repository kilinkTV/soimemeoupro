import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-bricolage)", "system-ui", "sans-serif"],
      },
      // Coins presque droits et cartes à plat : style « atelier ».
      borderRadius: { md: "6px", lg: "6px", xl: "6px", "2xl": "6px", "3xl": "6px" },
      boxShadow: { sm: "none", md: "none" },
      colors: {
        // Bruns chauds à la place des gris bleutés de Tailwind : tout le site utilise
        // déjà "slate", le redéfinir ici suffit à changer de palette partout.
        slate: {
          50: "#f7f4f0",
          100: "#efebe6",
          200: "#e2dbd3",
          300: "#cfc6bd",
          400: "#a99e94",
          500: "#6b6058",
          600: "#54483f",
          700: "#40362f",
          800: "#3a322c",
          900: "#2b2622",
          950: "#17120f",
        },
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
          950: "#431407",
        },
      },
    },
  },
  plugins: [typography],
};

export default config;
