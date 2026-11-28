// Pure, frame-free physics for the coffee story. Everything is a function of
// scroll progress p ∈ [0,1] so scrolling back up replays the state exactly.
// SI units internally; 1 world unit = UNIT metres (the mug is ~9.5 cm tall).

export const UNIT = 0.095;
export const G = 9.81;
export const G_U = G / UNIT;

// Mug interior, in the mug's local frame (base centre at origin).
export const MUG = {
  r: 0.42, // interior radius
  rCap: 0.425, // drawn surface radius, tucks under the glaze
  yb: 0.075, // inner floor
  yr: 0.99, // rim
  lipX: 0.475, // where the stream detaches, just outside the rim
  lipY: 0.98,
  pivotY: 0.5, // tilt pivot (held by the handle, roughly the centre)
} as const;
export const DEPTH = MUG.yr - MUG.yb;
export const CUP_VOLUME = Math.PI * (MUG.r * UNIT) ** 2 * (DEPTH * UNIT); // m³

export const F0 = 0.86; // poured to ~86% like a real cup
export const P_SPILL = 0.08; // lift + tilt to the rim before anything spills
export const P_EMPTY = 0.9;
export const YAW = Math.PI + 0.85; // pour to screen-left and toward camera, so you see into the cup
export const LIFT = 1.05;
export const FINAL_EXTRA_TILT = 0.3;
export const FLOOR_Y = 0.004;

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Normalised liquid volume in a cylinder tilted by theta whose surface sits
 * at axis height c above the floor. Surface in local frame: h(x) = c + x·tanθ.
 */
export function fillAt(theta: number, c: number): number {
  const t = Math.tan(theta);
  const r = MUG.r;
  const n = 64;
  let sum = 0;
  // x = -r·cos(u) turns the chord width into 2r·sin(u), integrand stays smooth.
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * Math.PI;
    const s = Math.sin(u);
    const h = clamp(c - r * Math.cos(u) * t, 0, DEPTH);
    sum += 2 * r * r * s * s * h;
  }
  return (sum * (Math.PI / n)) / (Math.PI * r * r * DEPTH);
}

/** Most the cup can hold at tilt theta: surface touches the low rim point. */
export function rimFill(theta: number): number {
  if (theta >= Math.PI / 2 - 1e-6) return 0;
  return fillAt(theta, DEPTH - MUG.r * Math.tan(theta));
}

/** Inverse of rimFill: the tilt at which a fill F just reaches the lip. */
export function tiltForFill(F: number): number {
  if (F >= 1) return 0;
  if (F <= 0) return Math.PI / 2;
  let lo = 0;
  let hi = Math.PI / 2 - 1e-6;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (rimFill(mid) > F) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Axis height c of the surface that holds fill F at tilt theta. */
export function levelFor(theta: number, F: number): number {
  const t = Math.tan(Math.min(theta, 1.55));
  let lo = -MUG.r * t;
  let hi = DEPTH + MUG.r * t;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (fillAt(theta, mid) < F) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export const THETA_START = tiltForFill(F0);

export interface Pose {
  fill: number; // fraction of cup interior
  theta: number; // tilt, rad
  lift: number; // world units
  slide: number; // 0..1 move from hero spot to story spot
  cam: number; // 0..1 camera from top-down hero to side view
  spilled: number; // 0..1 of the original pour
  drip: number; // 0..1 last drops off the lip after empty
}

export function poseAt(p: number): Pose {
  const q = clamp(p, 0, 1);
  let fill: number;
  let theta: number;
  if (q < P_SPILL) {
    fill = F0;
    theta = THETA_START * smoothstep(0.015, P_SPILL, q);
  } else if (q < P_EMPTY) {
    fill = F0 * (1 - (q - P_SPILL) / (P_EMPTY - P_SPILL));
    theta = tiltForFill(fill);
  } else {
    fill = 0;
    theta = Math.PI / 2 + FINAL_EXTRA_TILT * smoothstep(P_EMPTY, 1, q);
  }
  return {
    fill,
    theta,
    lift: LIFT * smoothstep(0, P_SPILL, q),
    slide: smoothstep(0, P_SPILL * 1.3, q),
    cam: smoothstep(0, 0.16, q),
    spilled: 1 - fill / F0,
    drip: q > P_EMPTY ? 1 - smoothstep(P_EMPTY, P_EMPTY + 0.05, q) : 0,
  };
}

export const POUR_DIR = { x: Math.cos(YAW), z: -Math.sin(YAW) };

export interface V3 {
  x: number;
  y: number;
  z: number;
}

/** World position of the pour lip. Mirrors the scene graph: rig(yaw) → tilt(-θ about z, at pivot) → mug. */
export function lipWorld(
  theta: number,
  lift: number,
  rigX: number,
  out: V3,
): V3 {
  const lx = MUG.lipX;
  const ly = MUG.lipY - MUG.pivotY;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const xp = lx * c + ly * s;
  out.x = rigX + xp * Math.cos(YAW);
  out.y = -lx * s + ly * c + lift + MUG.pivotY;
  out.z = -xp * Math.sin(YAW);
  return out;
}

// Sharp-crested weir over the lip: Q = Cd·(2/3)·√(2g)·b·h^1.5
const CD = 0.6;
const LIP_W = 0.022; // m, effective pour width of a round rim
export function weirExitSpeed(Q: number): number {
  if (Q <= 0) return 0;
  const h = Math.pow(Q / (CD * (2 / 3) * Math.sqrt(2 * G) * LIP_W), 2 / 3);
  return (2 / 3) * Math.sqrt(2 * G * h);
}

/** Continuity: A·v = Q, so the stream necks as it accelerates. World units. */
export function streamRadius(Q: number, speed: number): number {
  return Math.sqrt(Q / (Math.PI * Math.max(speed, 0.05))) / UNIT;
}

/** Seconds for a lip-height drop to hit the floor. */
export function fallTime(lipY: number): number {
  return Math.sqrt((2 * Math.max(lipY - FLOOR_Y, 0)) / G_U);
}

/** First sloshing mode of a cylinder: ω² = g·k·tanh(k·h), k = 1.841/R. */
export function sloshOmega(fill: number): number {
  const R = MUG.r * UNIT;
  const k = 1.841 / R;
  const h = Math.max(fill * DEPTH * UNIT, 0.004);
  return Math.sqrt(G * k * Math.tanh(k * h));
}

// Puddle: spilled volume spreads to a ~5 mm film. Volume poured between
// s_k and s_k+1 lands in blob k, so total area is exact at every p.
export const BLOBS = 7;
const FILM = 0.005;
const PUDDLE_AREA_U = (F0 * CUP_VOLUME) / FILM / (UNIT * UNIT);
export function blobRadius(k: number, spilled: number): number {
  const s0 = k / BLOBS;
  const share = clamp(spilled - s0, 0, 1 / BLOBS);
  return Math.sqrt((PUDDLE_AREA_U * share) / Math.PI);
}
