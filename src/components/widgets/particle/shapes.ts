// Shape-sampling primitives for particle objects. Every builder writes into a
// shared Float32Array (x,y,z triples). Compose parts with weights, then
// normalize so all shapes share one height/center and can morph per-index.

export type Vec2 = [number, number];
export type Sampler = (n: number, out: Float32Array, off: number) => void;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Surface of revolution around Y. profile = [[radius, y], ...] bottom→top. */
export function sampleLathe(profile: Vec2[], shell = 0.82): Sampler {
  return (n, out, off) => {
    const segs: { i: number; cum: number }[] = [];
    let total = 0;
    for (let i = 0; i < profile.length - 1; i++) {
      const [r0, y0] = profile[i];
      const [r1, y1] = profile[i + 1];
      total += Math.PI * (r0 + r1) * Math.hypot(r1 - r0, y1 - y0) + 1e-5;
      segs.push({ i, cum: total });
    }
    for (let k = 0; k < n; k++) {
      const t = Math.random() * total;
      const seg = segs.find((s) => t <= s.cum) ?? segs[segs.length - 1];
      const [r0, y0] = profile[seg.i];
      const [r1, y1] = profile[seg.i + 1];
      const f = Math.random();
      const r = (r0 + (r1 - r0) * f) * (shell + (1 - shell) * Math.random());
      const a = Math.random() * Math.PI * 2;
      const o = off + k * 3;
      out[o] = Math.cos(a) * r;
      out[o + 1] = y0 + (y1 - y0) * f;
      out[o + 2] = Math.sin(a) * r;
    }
  };
}

export function pointInPolygon(x: number, y: number, poly: Vec2[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

/** Filled 2D silhouette in the XY plane, extruded along Z. Use for side-profile objects. */
export function sampleExtrude(
  poly: Vec2[],
  depth = 0.3,
  taper?: (x: number, y: number) => number,
): Sampler {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const [x, y] of poly) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  return (n, out, off) => {
    let k = 0;
    while (k < n) {
      const x = rand(minX, maxX);
      const y = rand(minY, maxY);
      if (!pointInPolygon(x, y, poly)) continue;
      const d = depth * (taper ? taper(x, y) : 1);
      const o = off + k * 3;
      out[o] = x;
      out[o + 1] = y;
      out[o + 2] = (Math.random() - 0.5) * d;
      k++;
    }
  };
}

export function sampleSphere(
  c: [number, number, number],
  r: number,
  shell = 0.85,
): Sampler {
  return (n, out, off) => {
    for (let k = 0; k < n; k++) {
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const rr = r * (shell + (1 - shell) * Math.random());
      const o = off + k * 3;
      out[o] = c[0] + s * Math.cos(a) * rr;
      out[o + 1] = c[1] + u * rr;
      out[o + 2] = c[2] + s * Math.sin(a) * rr;
    }
  };
}

/** Points on the surface of an axis-aligned box. */
export function sampleBox(
  c: [number, number, number],
  size: [number, number, number],
): Sampler {
  const [w, h, d] = size;
  const areas = [w * h, w * h, w * d, w * d, h * d, h * d];
  const total = areas.reduce((a, b) => a + b, 0);
  return (n, out, off) => {
    for (let k = 0; k < n; k++) {
      let t = Math.random() * total;
      let face = 0;
      while (t > areas[face]) t -= areas[face++];
      let x = rand(-w / 2, w / 2),
        y = rand(-h / 2, h / 2),
        z = rand(-d / 2, d / 2);
      if (face < 2) z = face === 0 ? -d / 2 : d / 2;
      else if (face < 4) y = face === 2 ? -h / 2 : h / 2;
      else x = face === 4 ? -w / 2 : w / 2;
      const o = off + k * 3;
      out[o] = c[0] + x;
      out[o + 1] = c[1] + y;
      out[o + 2] = c[2] + z;
    }
  };
}

/** Vertical cylinder (side + caps). */
export function sampleCylinder(
  c: [number, number, number],
  r: number,
  h: number,
): Sampler {
  return sampleLathe(
    [
      [0, c[1] - h / 2],
      [r, c[1] - h / 2],
      [r, c[1] + h / 2],
      [0, c[1] + h / 2],
    ].map(([rr, y]) => [rr, y] as Vec2),
  );
}

/** Torus in the XZ plane (rings, handles when rotated by caller). */
export function sampleTorus(
  c: [number, number, number],
  R: number,
  r: number,
): Sampler {
  return (n, out, off) => {
    for (let k = 0; k < n; k++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const o = off + k * 3;
      out[o] = c[0] + (R + r * Math.cos(v)) * Math.cos(u);
      out[o + 1] = c[1] + r * Math.sin(v);
      out[o + 2] = c[2] + (R + r * Math.cos(v)) * Math.sin(u);
    }
  };
}

/** Thick line segment from a to b (cross bars, antennae, spokes). */
export function sampleSegment(
  a: [number, number, number],
  b: [number, number, number],
  thick = 0.04,
): Sampler {
  return (n, out, off) => {
    for (let k = 0; k < n; k++) {
      const t = Math.random();
      const o = off + k * 3;
      out[o] = a[0] + (b[0] - a[0]) * t + (Math.random() - 0.5) * thick;
      out[o + 1] = a[1] + (b[1] - a[1]) * t + (Math.random() - 0.5) * thick;
      out[o + 2] = a[2] + (b[2] - a[2]) * t + (Math.random() - 0.5) * thick;
    }
  };
}

/** Post-transform: rotate points in [off, off+n) about the X axis (e.g. stand a torus upright). */
export function rotateX(
  out: Float32Array,
  off: number,
  n: number,
  angle: number,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  for (let k = 0; k < n; k++) {
    const o = off + k * 3;
    const y = out[o + 1],
      z = out[o + 2];
    out[o + 1] = y * c - z * s;
    out[o + 2] = y * s + z * c;
  }
}

/**
 * Combine weighted parts into exactly n points. Weights are relative; the last
 * part absorbs rounding so the total is always n (required for morphing).
 */
export function compose(
  n: number,
  parts: { w: number; s: Sampler }[],
): Float32Array {
  const out = new Float32Array(n * 3);
  const totalW = parts.reduce((a, p) => a + p.w, 0);
  let used = 0;
  parts.forEach((p, i) => {
    const count =
      i === parts.length - 1 ? n - used : Math.floor((n * p.w) / totalW);
    p.s(count, out, used * 3);
    used += count;
  });
  return normalize(out);
}

/** Center at origin and scale to a shared height so morphs occupy one volume. */
export function normalize(points: Float32Array, targetH = 1.75): Float32Array {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity,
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
  return points;
}
