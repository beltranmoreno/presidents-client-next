/** @type {import('tailwindcss').Config} */

// Semantic color tokens, defined (light + dark) in app/globals.css.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  darkMode: "class", // set on <html> by utils/theme.js
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts,jsx,tsx}", // rank badge colors live in utils/levels.js
  ],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        surface: { DEFAULT: token("surface"), muted: token("surface-muted") },
        border: token("border"),
        fg: { DEFAULT: token("fg"), muted: token("fg-muted"), subtle: token("fg-subtle") },
        primary: {
          DEFAULT: token("primary"),
          hover: token("primary-hover"),
          fg: token("primary-fg"),
          text: token("primary-text"),
          soft: token("primary-soft"),
          "soft-fg": token("primary-soft-fg"),
        },
        danger: { DEFAULT: token("danger"), soft: token("danger-soft"), "soft-fg": token("danger-soft-fg") },
        warning: { DEFAULT: token("warning"), soft: token("warning-soft"), "soft-fg": token("warning-soft-fg") },
        success: token("success"),
        card: {
          DEFAULT: token("card"),
          border: token("card-border"),
          ink: token("card-ink"),
          red: token("card-red"),
          back: token("card-back"),
        },
        felt: { DEFAULT: token("felt"), edge: token("felt-edge"), fg: token("felt-fg") },
        gold: token("gold"),
        silver: token("silver"),
      },
      borderColor: { DEFAULT: token("border") },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-6px)" },
          "40%, 80%": { transform: "translateX(6px)" },
        },
      },
      animation: {
        shake: "shake 0.4s ease-in-out",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
