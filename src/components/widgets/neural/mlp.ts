// Tiny multilayer perceptron with real forward + backprop + SGD, in pure TS.
// No library, no pretrained weights — the network learns live in the browser.
// Hidden layers use tanh; the output is a sigmoid trained with binary
// cross-entropy. Powers the NeuralPlayground signature widget (the "AI" theme).

export interface Point {
  x: number; // in [-1, 1]
  y: number;
  label: 0 | 1;
}

function xavier(inDim: number, outDim: number): number[][] {
  const scale = Math.sqrt(1 / inDim);
  return Array.from({ length: outDim }, () =>
    Array.from({ length: inDim }, () => (Math.random() * 2 - 1) * scale),
  );
}

const tanh = Math.tanh;
const dtanh = (a: number) => 1 - a * a; // a = tanh(z)
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export class MLP {
  readonly sizes: number[];
  private W: number[][][]; // W[l][out][in]
  private b: number[][]; // b[l][out]

  constructor(sizes: number[]) {
    this.sizes = sizes;
    this.W = [];
    this.b = [];
    for (let l = 1; l < sizes.length; l++) {
      this.W.push(xavier(sizes[l - 1], sizes[l]));
      this.b.push(new Array(sizes[l]).fill(0));
    }
  }

  // Returns sigmoid probability of class 1.
  predict(input: number[]): number {
    let a = input;
    for (let l = 0; l < this.W.length; l++) {
      const out = new Array(this.W[l].length);
      const last = l === this.W.length - 1;
      for (let i = 0; i < this.W[l].length; i++) {
        let z = this.b[l][i];
        const row = this.W[l][i];
        for (let j = 0; j < a.length; j++) z += row[j] * a[j];
        out[i] = last ? sigmoid(z) : tanh(z);
      }
      a = out;
    }
    return a[0];
  }

  // One full-batch gradient-descent step. Returns loss and accuracy.
  trainStep(data: Point[], lr: number): { loss: number; acc: number } {
    const L = this.W.length;
    const gW = this.W.map((layer) => layer.map((row) => row.map(() => 0)));
    const gB = this.b.map((row) => row.map(() => 0));
    let loss = 0;
    let correct = 0;

    for (const p of data) {
      // Forward, caching activations per layer.
      const acts: number[][] = [[p.x, p.y]];
      for (let l = 0; l < L; l++) {
        const prev = acts[l];
        const out = new Array(this.W[l].length);
        const last = l === L - 1;
        for (let i = 0; i < this.W[l].length; i++) {
          let z = this.b[l][i];
          const row = this.W[l][i];
          for (let j = 0; j < prev.length; j++) z += row[j] * prev[j];
          out[i] = last ? sigmoid(z) : tanh(z);
        }
        acts.push(out);
      }

      const yHat = acts[L][0];
      const y = p.label;
      const eps = 1e-7;
      loss += -(y * Math.log(yHat + eps) + (1 - y) * Math.log(1 - yHat + eps));
      if ((yHat >= 0.5 ? 1 : 0) === y) correct++;

      // Backward. Output delta for sigmoid + BCE is (yHat - y).
      let delta = [yHat - y];
      for (let l = L - 1; l >= 0; l--) {
        const prev = acts[l];
        for (let i = 0; i < this.W[l].length; i++) {
          gB[l][i] += delta[i];
          for (let j = 0; j < prev.length; j++)
            gW[l][i][j] += delta[i] * prev[j];
        }
        if (l > 0) {
          const prevDelta = new Array(prev.length).fill(0);
          for (let j = 0; j < prev.length; j++) {
            let s = 0;
            for (let i = 0; i < this.W[l].length; i++)
              s += this.W[l][i][j] * delta[i];
            prevDelta[j] = s * dtanh(prev[j]); // prev are tanh activations here
          }
          delta = prevDelta;
        }
      }
    }

    // Apply averaged gradients.
    const n = data.length;
    for (let l = 0; l < L; l++) {
      for (let i = 0; i < this.W[l].length; i++) {
        this.b[l][i] -= (lr * gB[l][i]) / n;
        for (let j = 0; j < this.W[l][i].length; j++) {
          this.W[l][i][j] -= (lr * gW[l][i][j]) / n;
        }
      }
    }
    return { loss: loss / n, acc: correct / n };
  }
}

export type DatasetKind = "moons" | "circle" | "spiral" | "xor";

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function makeDataset(
  kind: DatasetKind,
  n: number,
  noise: number,
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) {
    const label: 0 | 1 = i % 2 === 0 ? 0 : 1;
    let x = 0;
    let y = 0;
    if (kind === "moons") {
      const t = rand(0, Math.PI);
      if (label === 0) {
        x = Math.cos(t);
        y = Math.sin(t) - 0.3;
      } else {
        x = 1 - Math.cos(t);
        y = -Math.sin(t) + 0.3;
      }
      x = x - 0.5;
    } else if (kind === "circle") {
      const t = rand(0, Math.PI * 2);
      const r = label === 1 ? rand(0, 0.45) : rand(0.6, 1);
      x = Math.cos(t) * r;
      y = Math.sin(t) * r;
    } else if (kind === "spiral") {
      const r = (i / n) * 1;
      const t = 1.75 * r * Math.PI * 2 + (label === 1 ? Math.PI : 0);
      x = r * Math.cos(t);
      y = r * Math.sin(t);
    } else {
      // xor: class 1 in opposite quadrants.
      x = rand(-1, 1);
      y = rand(-1, 1);
      pts.push({ x, y, label: x * y > 0 ? 1 : 0 });
      pts[pts.length - 1].x += rand(-noise, noise);
      pts[pts.length - 1].y += rand(-noise, noise);
      continue;
    }
    pts.push({ x: x + rand(-noise, noise), y: y + rand(-noise, noise), label });
  }
  return pts;
}
