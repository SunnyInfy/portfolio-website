import {
  compose,
  sampleLathe,
  type Sampler,
} from "@/components/widgets/particle/shapes";

// Body: thick wall, rolled rim, and a filled coffee surface so it reads solid.
const MUG_PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.36, 0.0],
  [0.4, 0.03],
  [0.42, 0.08],
  [0.42, 0.92],
  [0.45, 0.97],
  [0.43, 1.0], // outer wall + rolled rim
  [0.37, 0.97],
  [0.36, 0.9], // inner lip
  [0.2, 0.9],
  [0.0, 0.9], // coffee surface
];

// Half-torus loop standing in the XY plane on the +x side of the body.
function handle(cx: number, cy: number, R: number, r: number): Sampler {
  return (n, out, off) => {
    for (let k = 0; k < n; k++) {
      const u = (Math.random() - 0.5) * Math.PI * 1.15; // outer arc only
      const v = Math.random() * Math.PI * 2;
      const ring = R + r * Math.cos(v);
      const o = off + k * 3;
      out[o] = cx + ring * Math.cos(u);
      out[o + 1] = cy + ring * Math.sin(u);
      out[o + 2] = r * Math.sin(v);
    }
  };
}

// Rising sinusoidal wisps that thin and widen toward the top.
function steam(baseY: number, height: number): Sampler {
  const wisps = [
    { x: -0.15, z: 0.04, phase: 0.0 },
    { x: 0.02, z: -0.05, phase: 2.1 },
    { x: 0.17, z: 0.03, phase: 4.2 },
  ];
  return (n, out, off) => {
    for (let k = 0; k < n; k++) {
      const w = wisps[k % wisps.length];
      const t = Math.pow(Math.random(), 1.5); // denser near the cup
      const y = baseY + t * height;
      const sway = 0.05 + 0.08 * t;
      const spread = 0.015 + 0.05 * t;
      const o = off + k * 3;
      out[o] =
        w.x + Math.sin(t * 9 + w.phase) * sway + (Math.random() - 0.5) * spread;
      out[o + 1] = y;
      out[o + 2] =
        w.z +
        Math.cos(t * 7 + w.phase) * sway * 0.5 +
        (Math.random() - 0.5) * spread;
    }
  };
}

export const buildMug = (n: number) =>
  compose(n, [
    { w: 60, s: sampleLathe(MUG_PROFILE, 0.9) },
    { w: 19, s: handle(0.43, 0.5, 0.22, 0.055) },
    { w: 21, s: steam(1.04, 0.72) },
  ]);
