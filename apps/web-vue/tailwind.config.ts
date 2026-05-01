import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app.vue",
    "./components/**/*.{vue,js,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./composables/**/*.{js,ts}",
    "./plugins/**/*.{js,ts}",
  ],
  theme: {
    extend: {
      colors: {
        flora: {
          lavender: "rgb(var(--flora-lavender) / <alpha-value>)",
          deep: "rgb(var(--flora-deep) / <alpha-value>)",
          soft: "rgb(var(--flora-soft) / <alpha-value>)",
          muted: "rgb(var(--flora-muted) / <alpha-value>)",
          lilac: "rgb(var(--flora-lilac) / <alpha-value>)",
          veil: "rgb(var(--flora-veil) / <alpha-value>)",
          blush: "rgb(var(--flora-blush) / <alpha-value>)",
        },
        rose: {
          cream: "rgb(var(--rose-cream) / <alpha-value>)",
          blush: "rgb(var(--rose-blush) / <alpha-value>)",
          mauve: "rgb(var(--rose-mauve) / <alpha-value>)",
          deep: "rgb(var(--rose-deep) / <alpha-value>)",
          earth: "rgb(var(--rose-earth) / <alpha-value>)",
          ivory: "rgb(var(--rose-ivory) / <alpha-value>)",
          dust: "rgb(var(--rose-dust) / <alpha-value>)",
        },
        garden: {
          moss: "rgb(var(--garden-moss) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        bloom: "0 24px 60px rgba(91, 43, 130, 0.16)",
        card: "0 16px 40px rgba(91, 43, 130, 0.12)",
        glow: "0 10px 30px rgba(91, 43, 130, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;

