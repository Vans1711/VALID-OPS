/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#08090c",
          900: "#0f1115",
          800: "#1a1d24",
          700: "#262a32",
          600: "#3d4350",
          500: "#5b6270",
          400: "#7a8291",
          300: "#9aa1ad",
          200: "#c4c9d2",
          100: "#e7e9ec",
          50: "#f4f5f7",
        },
        accent: {
          700: "#1e4480",
          600: "#2a569a",
          500: "#3266ad",
          400: "#5a8ac4",
          300: "#89afd8",
          200: "#b8d4ec",
          100: "#e6eef8",
          50: "#f2f7fc",
        },
        ok: {
          700: "#15652f",
          600: "#1e7e3e",
          500: "#27a04f",
          100: "#e3f5e9",
          50: "#f0faf3",
        },
        warn: {
          700: "#926217",
          600: "#b7791f",
          500: "#d69a28",
          100: "#fbf0dd",
          50: "#fdf8ef",
        },
        bad: {
          700: "#962d22",
          600: "#c0392b",
          500: "#d94f41",
          100: "#fbe9e7",
          50: "#fdf4f3",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Fira Code",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(15,17,21,0.06), 0 1px 2px -1px rgba(15,17,21,0.04)",
        "card-hover": "0 4px 12px 0 rgba(15,17,21,0.08), 0 2px 4px -2px rgba(15,17,21,0.04)",
        glow: "0 0 20px rgba(50,102,173,0.15)",
        inner: "inset 0 1px 2px rgba(15,17,21,0.06)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1rem",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "slide-in-left": "slideInLeft 0.3s ease-out",
        "count-up": "countUp 0.8s ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
        "shimmer": "shimmer 1.5s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInLeft: {
          "0%": { opacity: "0", transform: "translateX(-8px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        countUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
