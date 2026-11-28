// Procedural chess pieces as particle point clouds. Classic pieces
// (pawn/rook/bishop/queen/king) are surfaces of revolution defined by a 2D
// profile [radius, height]; sampled around the axis they project to a filled,
// readable side silhouette. The rook is castellated, queen/king get a crown,
// the king a cross, and the knight is sampled from a horse-head silhouette.
// Every piece returns exactly N points so morphing is a per-index lerp.

export type PieceKind = "P" | "N" | "B" | "R" | "Q" | "K";
export const PIECE_ORDER: PieceKind[] = ["P", "N", "B", "R", "Q", "K"];
export const PIECE_LABEL: Record<PieceKind, string> = {
  P: "\u265F",
  N: "\u265E",
  B: "\u265D",
  R: "\u265C",
  Q: "\u265B",
  K: "\u265A",
};

type Profile = [number, number][]; // [radius, y], bottom -> top

// Shared Staunton-style base: a wide stepped disk.
const BASE: Profile = [
  [0.0, 0.0],
  [0.46, 0.0],
  [0.46, 0.05],
  [0.42, 0.08],
  [0.34, 0.11],
  [0.3, 0.15],
  [0.26, 0.19],
];

const BODY: Record<"P" | "B" | "R" | "Q" | "K", Profile> = {
  P: [
    [0.17, 0.24],
    [0.13, 0.34],
    [0.12, 0.44],
    [0.2, 0.49],
    [0.2, 0.52],
    [0.12, 0.55], // collar
    [0.11, 0.58],
    [0.19, 0.64],
    [0.19, 0.73],
    [0.14, 0.8],
    [0.07, 0.85],
    [0.0, 0.88], // ball head
  ],
  R: [
    [0.23, 0.22],
    [0.2, 0.3],
    [0.2, 0.62],
    [0.26, 0.66],
    [0.29, 0.71], // top flare
    [0.29, 0.74],
    [0.29, 0.9],
    [0.2, 0.9], // battlement band (castellated in post)
  ],
  B: [
    [0.19, 0.24],
    [0.14, 0.34],
    [0.12, 0.5],
    [0.2, 0.56],
    [0.2, 0.59],
    [0.12, 0.62], // collar
    [0.11, 0.65],
    [0.19, 0.74],
    [0.19, 0.86],
    [0.12, 0.95],
    [0.06, 1.0],
    [0.08, 1.04],
    [0.0, 1.08], // finial ball
  ],
  Q: [
    [0.22, 0.24],
    [0.15, 0.36],
    [0.14, 0.6],
    [0.21, 0.66],
    [0.21, 0.69],
    [0.14, 0.72], // collar
    [0.24, 0.8], // crown base ring (spikes added in post)
  ],
  K: [
    [0.22, 0.24],
    [0.16, 0.36],
    [0.15, 0.66],
    [0.22, 0.72],
    [0.22, 0.75],
    [0.15, 0.78], // collar
    [0.25, 0.86],
    [0.2, 0.9], // crown band (cross added in post)
  ],
};

function profileFor(kind: "P" | "B" | "R" | "Q" | "K"): Profile {
  return [...BASE, ...BODY[kind]];
}

function sampleLathe(
  profile: Profile,
  n: number,
  out: Float32Array,
  off: number,
) {
  const segs: { i: number; cum: number }[] = [];
  let total = 0;
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i];
    const [r1, y1] = profile[i + 1];
    const slant = Math.hypot(r1 - r0, y1 - y0);
    total += Math.PI * (r0 + r1) * slant + 1e-5;
    segs.push({ i, cum: total });
  }
  for (let k = 0; k < n; k++) {
    const t = Math.random() * total;
    const seg = segs.find((s) => t <= s.cum) ?? segs[segs.length - 1];
    const [r0, y0] = profile[seg.i];
    const [r1, y1] = profile[seg.i + 1];
    const f = Math.random();
    // Thin shell band (0.82..1.0 of radius) for solidity without a hollow ring.
    const r = (r0 + (r1 - r0) * f) * (0.82 + 0.18 * Math.random());
    const y = y0 + (y1 - y0) * f;
    const a = Math.random() * Math.PI * 2;
    out[off + k * 3] = Math.cos(a) * r;
    out[off + k * 3 + 1] = y;
    out[off + k * 3 + 2] = Math.sin(a) * r;
  }
}

// Snap points in the rook's top band into 4 merlons (remove the gaps).
function castellate(out: Float32Array, n: number, yFrom: number) {
  const sector = Math.PI / 2;
  for (let k = 0; k < n; k++) {
    const o = k * 3;
    if (out[o + 1] < yFrom) continue;
    const x = out[o],
      z = out[o + 2];
    const r = Math.hypot(x, z);
    let a = Math.atan2(z, x);
    const idx = Math.round(a / sector); // snap toward a merlon center
    a = idx * sector + (Math.random() - 0.5) * 0.5;
    out[o] = Math.cos(a) * r;
    out[o + 2] = Math.sin(a) * r;
  }
}

// Ring of pointed spikes forming a coronet.
function crown(
  n: number,
  out: Float32Array,
  off: number,
  cy: number,
  radius: number,
  spikes: number,
  h: number,
) {
  for (let k = 0; k < n; k++) {
    const s = Math.floor(Math.random() * spikes);
    const up = Math.random();
    const a = (s / spikes) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
    const r = radius * (1 - up * 0.45);
    out[off + k * 3] = Math.cos(a) * r;
    out[off + k * 3 + 1] = cy + up * h;
    out[off + k * 3 + 2] = Math.sin(a) * r;
  }
}

// Horse-head silhouette (facing left), x roughly [-0.52, 0.28], y [0.15, 1.0].
const KNIGHT: [number, number][] = [
  [0.22, 0.15],
  [0.26, 0.42],
  [0.25, 0.6],
  [0.2, 0.76],
  [0.27, 0.9],
  [0.17, 0.87],
  [0.21, 1.0],
  [0.11, 0.93],
  [0.02, 0.97],
  [-0.12, 0.9],
  [-0.26, 0.82],
  [-0.36, 0.74],
  [-0.46, 0.65],
  [-0.52, 0.55],
  [-0.45, 0.49],
  [-0.31, 0.53],
  [-0.22, 0.47],
  [-0.27, 0.37],
  [-0.15, 0.29],
  [-0.13, 0.19],
  [-0.08, 0.15],
];

function pointInPolygon(x: number, y: number, poly: [number, number][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

function sampleKnight(n: number, out: Float32Array) {
  // Grounding base (revolution), then the head silhouette.
  const baseN = Math.floor(n * 0.16);
  sampleLathe([...BASE, [0.2, 0.2], [0.17, 0.26]], baseN, out, 0);
  let count = baseN;
  while (count < n) {
    const x = -0.55 + Math.random() * 0.85;
    const y = 0.15 + Math.random() * 0.88;
    if (!pointInPolygon(x, y, KNIGHT)) continue;
    // Thickness tapers toward the muzzle so it reads as a head, not a slab.
    const thick = 0.34 * (0.5 + (0.5 * (x + 0.55)) / 0.85);
    out[count * 3] = x;
    out[count * 3 + 1] = y;
    out[count * 3 + 2] = (Math.random() - 0.5) * thick;
    count++;
  }
}

// Center at origin and scale to a shared height so morphs occupy the same volume.
function normalize(points: Float32Array, targetH = 1.75) {
  let minY = Infinity,
    maxY = -Infinity,
    minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (let i = 0; i < points.length; i += 3) {
    minX = Math.min(minX, points[i]);
    maxX = Math.max(maxX, points[i]);
    minY = Math.min(minY, points[i + 1]);
    maxY = Math.max(maxY, points[i + 1]);
    minZ = Math.min(minZ, points[i + 2]);
    maxZ = Math.max(maxZ, points[i + 2]);
  }
  const cx = (minX + maxX) / 2,
    cy = (minY + maxY) / 2,
    cz = (minZ + maxZ) / 2;
  const scale = targetH / Math.max(1e-4, maxY - minY);
  for (let i = 0; i < points.length; i += 3) {
    points[i] = (points[i] - cx) * scale;
    points[i + 1] = (points[i + 1] - cy) * scale;
    points[i + 2] = (points[i + 2] - cz) * scale;
  }
}

export function buildPiece(kind: PieceKind, n: number): Float32Array {
  const out = new Float32Array(n * 3);
  if (kind === "N") {
    sampleKnight(n, out);
  } else if (kind === "Q") {
    const body = Math.floor(n * 0.8);
    sampleLathe(profileFor("Q"), body, out, 0);
    crown(n - body, out, body * 3, 0.8, 0.28, 6, 0.2);
  } else if (kind === "K") {
    const body = Math.floor(n * 0.78);
    sampleLathe(profileFor("K"), body, out, 0);
    const crownN = Math.floor((n - body) * 0.55);
    crown(crownN, out, body * 3, 0.9, 0.24, 5, 0.12);
    for (let k = body + crownN; k < n; k++) {
      const vertical = Math.random() < 0.6;
      const t = Math.random();
      if (vertical) {
        out[k * 3] = (Math.random() - 0.5) * 0.05;
        out[k * 3 + 1] = 1.04 + t * 0.2;
        out[k * 3 + 2] = (Math.random() - 0.5) * 0.05;
      } else {
        out[k * 3] = (t - 0.5) * 0.2;
        out[k * 3 + 1] = 1.1 + (Math.random() - 0.5) * 0.05;
        out[k * 3 + 2] = (Math.random() - 0.5) * 0.05;
      }
    }
  } else if (kind === "R") {
    sampleLathe(profileFor("R"), n, out, 0);
    castellate(out, n, 0.72);
  } else {
    sampleLathe(profileFor(kind), n, out, 0);
  }
  normalize(out);
  return out;
}

export function buildAllPieces(n: number): Record<PieceKind, Float32Array> {
  return {
    P: buildPiece("P", n),
    N: buildPiece("N", n),
    B: buildPiece("B", n),
    R: buildPiece("R", n),
    Q: buildPiece("Q", n),
    K: buildPiece("K", n),
  };
}
