// Conway's Game of Life on a toroidal grid — the capstone sandbox (math +
// automation, genuinely "alive"). Fixed dimensions so a board encodes to a
// stable, shareable string. No backend: a visitor's "mark" is just a pattern in
// the URL. Powers the Finale section.

export const COLS = 64;
export const ROWS = 36;

export function emptyGrid(): Uint8Array {
  return new Uint8Array(COLS * ROWS);
}

const idx = (c: number, r: number) => r * COLS + c;

export function step(cur: Uint8Array, next: Uint8Array): void {
  for (let r = 0; r < ROWS; r++) {
    const rUp = (r - 1 + ROWS) % ROWS;
    const rDn = (r + 1) % ROWS;
    for (let c = 0; c < COLS; c++) {
      const cLt = (c - 1 + COLS) % COLS;
      const cRt = (c + 1) % COLS;
      const n =
        cur[idx(cLt, rUp)] +
        cur[idx(c, rUp)] +
        cur[idx(cRt, rUp)] +
        cur[idx(cLt, r)] +
        cur[idx(cRt, r)] +
        cur[idx(cLt, rDn)] +
        cur[idx(c, rDn)] +
        cur[idx(cRt, rDn)];
      next[idx(c, r)] = n === 3 || (n === 2 && cur[idx(c, r)]) ? 1 : 0;
    }
  }
}

export function randomize(grid: Uint8Array, density = 0.28): void {
  for (let i = 0; i < grid.length; i++)
    grid[i] = Math.random() < density ? 1 : 0;
}

// Stamp a pattern (array of [dx,dy] live cells) centered near (c,r), wrapping.
export function stamp(
  grid: Uint8Array,
  pattern: number[][],
  c: number,
  r: number,
): void {
  for (const [dx, dy] of pattern) {
    const cc = (((c + dx) % COLS) + COLS) % COLS;
    const rr = (((r + dy) % ROWS) + ROWS) % ROWS;
    grid[idx(cc, rr)] = 1;
  }
}

export const PATTERNS: Record<string, number[][]> = {
  glider: [
    [0, 0],
    [1, 1],
    [2, 1],
    [0, 2],
    [1, 2],
  ],
  pulsar: (() => {
    // Classic period-3 oscillator.
    const base = [2, 3, 4, 8, 9, 10];
    const cells: number[][] = [];
    for (const i of [0, 5, 7, 12]) {
      for (const j of base) {
        cells.push([j, i]);
        cells.push([i, j]);
      }
    }
    return cells;
  })(),
  "glider gun": [
    [24, 0],
    [22, 1],
    [24, 1],
    [12, 2],
    [13, 2],
    [20, 2],
    [21, 2],
    [34, 2],
    [35, 2],
    [11, 3],
    [15, 3],
    [20, 3],
    [21, 3],
    [34, 3],
    [35, 3],
    [0, 4],
    [1, 4],
    [10, 4],
    [16, 4],
    [20, 4],
    [21, 4],
    [0, 5],
    [1, 5],
    [10, 5],
    [14, 5],
    [16, 5],
    [17, 5],
    [22, 5],
    [24, 5],
    [10, 6],
    [16, 6],
    [24, 6],
    [11, 7],
    [15, 7],
    [12, 8],
    [13, 8],
  ],
};

// Compact, URL-safe encoding: "CxR.<base64 of packed bits>".
export function encode(grid: Uint8Array): string {
  const bytes = new Uint8Array(Math.ceil(grid.length / 8));
  for (let i = 0; i < grid.length; i++) {
    if (grid[i]) bytes[i >> 3] |= 1 << (7 - (i & 7));
  }
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return `${COLS}x${ROWS}.${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

export function decode(str: string): Uint8Array | null {
  const m = str.match(/^(\d+)x(\d+)\.(.+)$/);
  if (!m) return null;
  if (Number(m[1]) !== COLS || Number(m[2]) !== ROWS) return null;
  try {
    const b64 = m[3].replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const grid = emptyGrid();
    for (let i = 0; i < grid.length; i++) {
      const byte = bin.charCodeAt(i >> 3) || 0;
      grid[i] = (byte >> (7 - (i & 7))) & 1;
    }
    return grid;
  } catch {
    return null;
  }
}

export const population = (grid: Uint8Array): number => {
  let n = 0;
  for (let i = 0; i < grid.length; i++) n += grid[i];
  return n;
};
