// Latte art drawn once to a canvas: crema with tiger-striping, a poured heart
// with layered rings and pull-through, and "My Code Story" set in the microfoam.

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function heartPath(
  g: CanvasRenderingContext2D,
  s: number,
  cx: number,
  cy: number,
) {
  g.beginPath();
  for (let i = 0; i <= 220; i++) {
    const t = (i / 220) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    if (i === 0) g.moveTo(cx + x * s, cy - y * s);
    else g.lineTo(cx + x * s, cy - y * s);
  }
  g.closePath();
}

export const CREMA_EDGE = "#5a3117";

export function drawLatte(
  text: string,
  fontFamily: string,
  size = 1024,
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const R = size / 2;
  const rand = rng(7);

  // Corners stay edge-crema: clamp-to-edge shows them once the art drifts out.
  g.fillStyle = CREMA_EDGE;
  g.fillRect(0, 0, size, size);
  const crema = g.createRadialGradient(R, R * 1.04, R * 0.08, R, R, R);
  crema.addColorStop(0, "#c88d56");
  crema.addColorStop(0.5, "#b47746");
  crema.addColorStop(0.84, "#8d542b");
  crema.addColorStop(1, CREMA_EDGE);
  g.fillStyle = crema;
  g.beginPath();
  g.arc(R, R, R, 0, Math.PI * 2);
  g.fill();

  // Tiger-striping: tiny light and dark flecks.
  for (let i = 0; i < 3200; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * R * 0.98;
    const light = rand() > 0.55;
    g.fillStyle = light ? "rgba(236,196,150,0.07)" : "rgba(70,36,14,0.08)";
    g.beginPath();
    g.ellipse(
      R + Math.cos(a) * d,
      R + Math.sin(a) * d,
      2 + rand() * 7,
      1 + rand() * 3,
      rand() * Math.PI,
      0,
      Math.PI * 2,
    );
    g.fill();
  }

  const s = size * 0.0178;
  const cx = R;
  const cy = R * 1.12;

  g.save();
  g.shadowColor = "rgba(250,238,220,0.55)";
  g.shadowBlur = size * 0.022;
  g.fillStyle = "#f4eadb";
  heartPath(g, s, cx, cy);
  g.fill();
  g.restore();

  // Pour layers: nested crescents pushed toward the lobes.
  for (const k of [0.8, 0.62, 0.45, 0.3]) {
    g.strokeStyle = `rgba(178,118,70,${0.32 + (1 - k) * 0.25})`;
    g.lineWidth = size * 0.006;
    heartPath(g, s * k, cx, cy - (1 - k) * s * 7);
    g.stroke();
  }

  // Pull-through: a tapered crema line from the notch to past the tip.
  const top = cy - s * 6.5;
  const tip = cy + s * 18.5;
  g.fillStyle = "rgba(170,110,64,0.75)";
  g.beginPath();
  g.moveTo(cx - size * 0.012, top);
  g.quadraticCurveTo(cx - size * 0.004, (top + tip) / 2, cx, tip);
  g.quadraticCurveTo(
    cx + size * 0.004,
    (top + tip) / 2,
    cx + size * 0.012,
    top,
  );
  g.closePath();
  g.fill();

  // Text arced along the far side of the cup, in microfoam.
  const fontPx = Math.round(size * 0.068);
  g.font = `italic 500 ${fontPx}px ${fontFamily}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "rgba(246,238,226,0.92)";
  g.shadowColor = "rgba(250,240,225,0.5)";
  g.shadowBlur = size * 0.01;
  const arcR = R * 0.77;
  const spacing = fontPx * 0.06;
  const widths = Array.from(text, (ch) => g.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  let ang = -Math.PI / 2 - total / arcR / 2;
  for (let i = 0; i < text.length; i++) {
    const half = widths[i] / arcR / 2;
    ang += half;
    g.save();
    g.translate(R + Math.cos(ang) * arcR, R + Math.sin(ang) * arcR);
    g.rotate(ang + Math.PI / 2);
    g.fillText(text[i], 0, 0);
    g.restore();
    ang += half;
  }
  return c;
}

export function drawContactShadow(size = 256): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, "rgba(0,0,0,0.9)");
  grad.addColorStop(0.45, "rgba(0,0,0,0.55)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

// Table lit by a pool of light that falls off into the page colour: no horizon line.
export function drawFloorPool(size = 512): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const h = size / 2;
  const grad = g.createRadialGradient(h, h, 0, h, h, h);
  grad.addColorStop(0, "#8f7e6c");
  grad.addColorStop(0.3, "#766657");
  grad.addColorStop(0.62, "#2e2620");
  grad.addColorStop(1, "#0f0d0b");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
