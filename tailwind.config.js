/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: {
          bg: "var(--app-bg)",
          surface: "var(--app-surface)",
          "surface-soft": "var(--app-surface-soft)",
          border: "var(--app-border)",
          text: "var(--app-text)",
          muted: "var(--app-muted)",
          accent: "var(--app-accent)",
        },
        "custom-dark": "rgba(21, 45, 67, 0.164)",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0", transform: "translateY(5px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.2s ease-out forwards",
        slideIn: "slideIn 0.2s ease-out forwards",
      },
    },
  },
  plugins: [
    require("tailwindcss-motion"),
    require("tailwind-scrollbar-hide"),
  ],
};
