import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Engineering-editorial palette: warm graphite/bone neutrals + one ember accent.
        dark: {
          bg: "#0B0B0C",
          surface: "#141415",
          surface2: "#1C1C1E",
          fg: "#EDE8DF",
          secondary: "#8A8A86",
          line: "rgba(237,232,223,0.12)",
        },
        ink: "#0B0B0C",
        bone: "#EDE8DF",
        graphite: "#8A8A86",
        ember: "#F24E1E",
        emberDim: "#C23D16",
        // Legacy accent names repurposed to the ember system so existing chrome
        // adopts the new look without a mass rename. Widget internals use raw hex.
        neon: {
          cyan: "#F24E1E",
          magenta: "#C23D16",
          lime: "#F2A84E",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "JetBrains Mono", "monospace"],
      },
      // Sharpen everything to near-square — engineered, not blobby.
      borderRadius: {
        md: "2px",
        lg: "3px",
        xl: "4px",
        "2xl": "5px",
        "3xl": "6px",
      },
      boxShadow: {
        // Glows removed; a restrained ember ring remains for hover affordance.
        "neon-cyan": "0 0 24px -10px rgba(242,78,30,0.45)",
        "neon-magenta": "0 0 24px -10px rgba(194,61,22,0.45)",
        "neon-lime": "0 0 24px -10px rgba(242,168,78,0.4)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
