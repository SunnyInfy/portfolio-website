// Canonical color tokens for the cyberpunk dark theme. Mirror tailwind.config.ts.
export const colors = {
  dark: {
    bg: "#07090e",
    surface: "#0f1418",
    fg: "#f5f5f5",
    secondary: "#a0a0a0",
  },
  neon: {
    cyan: "#00d4ff",
    magenta: "#ff006e",
    lime: "#00ff41",
  },
} as const;

export type NeonAccent = keyof typeof colors.neon;

export const neonList: NeonAccent[] = ["cyan", "magenta", "lime"];

// Deterministic accent for a given index/string — keeps tag colors stable.
export function accentFor(seed: number | string): NeonAccent {
  const n =
    typeof seed === "number"
      ? seed
      : seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return neonList[n % neonList.length];
}
