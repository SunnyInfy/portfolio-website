// Lorenz attractor — classic chaotic system producing the butterfly shape.
export interface LorenzState {
  x: number;
  y: number;
  z: number;
}

export const LORENZ = { sigma: 10, rho: 28, beta: 8 / 3 };

// Advance the system by dt using a simple Euler step.
export function stepLorenz(s: LorenzState, dt: number): LorenzState {
  const dx = LORENZ.sigma * (s.y - s.x);
  const dy = s.x * (LORENZ.rho - s.z) - s.y;
  const dz = s.x * s.y - LORENZ.beta * s.z;
  return { x: s.x + dx * dt, y: s.y + dy * dt, z: s.z + dz * dt };
}

export const INITIAL_LORENZ: LorenzState = { x: 0.1, y: 0, z: 0 };
