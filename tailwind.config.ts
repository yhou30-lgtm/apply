import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FCFAF6",
        surface: "#FFFFFF",
        subtle: "#F5F1E9",
        line: "#E9E3D8",
        ink: "#1C1B19",
        muted: "#6B6A66",
        faint: "#9A988F",
        accent: { DEFAULT: "#0F766E", soft: "#E3F3F0", ink: "#0B5A54" },
        coral: { DEFAULT: "#D9573B", soft: "#FCEDE8" },
        amber: { DEFAULT: "#B7791F", soft: "#FBF1DC" },
        danger: { DEFAULT: "#C2362B", soft: "#FCEEEC" },
        warn: { DEFAULT: "#B7600A", soft: "#FDF1E3" },
        ok: { DEFAULT: "#2B7A4B", soft: "#EAF5EE" },
      },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      boxShadow: {
        card: "0 1px 2px rgba(28,27,25,0.04)",
        pop: "0 8px 30px rgba(28,27,25,0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
