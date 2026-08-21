import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        tram: {
          green: "#0F3D2E",
          deep: "#0A2A20",
          ink: "#06170F",
          moss: "#1C5C45",
          brass: "#C9A227",
          gold: "#E3C15C",
          cream: "#F6EEDC",
          paper: "#FBF6EA",
          kraft: "#D9BC8C",
          chilli: "#B3402C",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        ticket: ["var(--font-ticket)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(6, 23, 15, 0.45)",
        lift: "0 18px 40px -18px rgba(6, 23, 15, 0.6)",
      },
      backgroundImage: {
        "tram-rails":
          "repeating-linear-gradient(90deg, rgba(201,162,39,0.35) 0 10px, transparent 10px 22px)",
      },
      keyframes: {
        roll: {
          "0%": { transform: "translateX(-12%)" },
          "100%": { transform: "translateX(112%)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        roll: "roll 9s linear infinite",
        fadeUp: "fadeUp 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
