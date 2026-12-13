import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#182126",
        paper: "#f4f5ef",
        signal: "#ed5b3f",
        moss: "#2d765e",
        sun: "#e8b84b",
        navy: {
          DEFAULT: "#061120",
          soft: "#0b1a2e",
          card: "#0d1f38",
          line: "#162842",
        },
        primary: {
          DEFAULT: "#0d6edc",
          hover: "#0b5ec0",
          glow: "#0f76e080",
        },
        status: {
          active: "#e65c45",
          checking: "#d9a637",
          restored: "#438c6a",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)"],
        body: ["var(--font-dm-sans)"],
        heading: ["var(--font-heading)"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      transitionDuration: {
        fast: "140ms",
        base: "220ms",
        slow: "380ms",
      },
      transitionTimingFunction: {
        enter: "cubic-bezier(0.16, 1, 0.3, 1)",
        exit: "cubic-bezier(0.4, 0, 1, 1)",
        spring: "cubic-bezier(0.22, 1.2, 0.36, 1)",
      },
      keyframes: {
        "ui-fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "ui-rise-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "ui-modal-in": {
          from: { opacity: "0", transform: "translateY(10px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "ui-sheet-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "ui-toast-in": {
          from: { opacity: "0", transform: "translateY(12px) scale(0.97)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "ui-shimmer": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "ui-fade-in 220ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "rise-in": "ui-rise-in 240ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "modal-in": "ui-modal-in 260ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "sheet-up": "ui-sheet-up 280ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "toast-in": "ui-toast-in 240ms cubic-bezier(0.22, 1.2, 0.36, 1) both",
        shimmer: "ui-shimmer 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
