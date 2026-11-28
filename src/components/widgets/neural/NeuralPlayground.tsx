"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Play, Pause, RotateCcw } from "lucide-react";
import { useInView } from "@/lib/hooks/useInView";
import {
  MLP,
  makeDataset,
  type DatasetKind,
  type Point,
} from "@/components/widgets/neural/mlp";

const G = 48; // decision-boundary grid resolution
const STEPS_PER_FRAME = 3;
const DATASETS: DatasetKind[] = ["moons", "circle", "spiral", "xor"];

export default function NeuralPlayground() {
  const reduce = useReducedMotion();
  const { ref: viewRef, inView } = useInView<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLCanvasElement | null>(null);
  const modelRef = useRef<MLP | null>(null);
  const dataRef = useRef<Point[]>([]);
  const runningRef = useRef(false);
  const lrRef = useRef(0.5);
  const epochRef = useRef(0);

  const [dataset, setDataset] = useState<DatasetKind>("moons");
  const [hidden, setHidden] = useState(12);
  const [noise, setNoise] = useState(0.1);
  const [lr, setLr] = useState(0.5);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState({ loss: 0, acc: 0, epoch: 0 });

  lrRef.current = lr;

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const model = modelRef.current;
    if (!canvas || !model) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Decision boundary into a small offscreen grid, then scale up smoothly.
    let grid = gridRef.current;
    if (!grid) {
      grid = document.createElement("canvas");
      grid.width = G;
      grid.height = G;
      gridRef.current = grid;
    }
    const gctx = grid.getContext("2d")!;
    const img = gctx.createImageData(G, G);
    for (let gy = 0; gy < G; gy++) {
      for (let gx = 0; gx < G; gx++) {
        const x = (gx / (G - 1)) * 2 - 1;
        const y = -((gy / (G - 1)) * 2 - 1);
        const p = model.predict([x, y]); // 0 => cyan, 1 => magenta
        const idx = (gy * G + gx) * 4;
        img.data[idx] = Math.round(255 * p); // R toward magenta
        img.data[idx + 1] = Math.round(120 * (1 - Math.abs(p - 0.5) * 2)); // G dims at boundary
        img.data[idx + 2] = Math.round(255 * (1 - p)); // B toward cyan
        img.data[idx + 3] = 150;
      }
    }
    gctx.putImageData(img, 0, 0);

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#07090e";
    ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = 0.85;
    ctx.drawImage(grid, 0, 0, W, H);
    ctx.globalAlpha = 1;

    // Training points on top.
    for (const pt of dataRef.current) {
      const px = ((pt.x + 1) / 2) * W;
      const py = ((1 - pt.y) / 2) * H;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = pt.label === 1 ? "#ff006e" : "#00d4ff";
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.stroke();
    }
  }, []);

  const rebuild = useCallback(() => {
    modelRef.current = new MLP([2, hidden, hidden, 1]);
    dataRef.current = makeDataset(dataset, 220, noise);
    epochRef.current = 0;
    setStats({ loss: 0, acc: 0, epoch: 0 });
    render();
  }, [dataset, hidden, noise, render]);

  // Build the network + data on mount and whenever the config changes.
  useEffect(() => {
    rebuild();
  }, [rebuild]);

  // Training loop (runs only while on-screen).
  useEffect(() => {
    if (!running || !inView) return;
    let raf = 0;
    let frame = 0;
    const loop = () => {
      const model = modelRef.current;
      if (model) {
        let last = { loss: 0, acc: 0 };
        for (let s = 0; s < STEPS_PER_FRAME; s++) {
          last = model.trainStep(dataRef.current, lrRef.current);
          epochRef.current++;
        }
        if (frame % 2 === 0) render();
        if (frame % 4 === 0)
          setStats({ loss: last.loss, acc: last.acc, epoch: epochRef.current });
      }
      frame++;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, inView, render]);

  // Auto-start once the widget scrolls into view (unless reduced-motion).
  const autoStarted = useRef(false);
  useEffect(() => {
    if (inView && !reduce && !autoStarted.current) {
      autoStarted.current = true;
      setRunning(true);
    }
  }, [inView, reduce]);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  const restart = useCallback(() => {
    rebuild();
  }, [rebuild]);

  return (
    <div
      ref={viewRef}
      className="flex flex-col gap-4 sm:flex-row sm:items-start"
    >
      <div className="shrink-0">
        <canvas
          ref={canvasRef}
          width={288}
          height={288}
          className="h-72 w-72 rounded-lg ring-1 ring-white/10"
          aria-label="Neural network decision boundary, updating as it trains"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 font-mono text-[11px] text-dark-secondary">
        <div className="flex flex-wrap gap-1.5">
          {DATASETS.map((d) => (
            <button
              key={d}
              onClick={() => setDataset(d)}
              className={`rounded border px-2 py-1 transition-colors ${
                dataset === d
                  ? "border-neon-cyan text-neon-cyan"
                  : "border-white/10 text-dark-secondary hover:border-white/30"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <Slider
          label="learn rate"
          value={lr}
          min={0.02}
          max={1.5}
          step={0.01}
          onChange={setLr}
          fmt={(v) => v.toFixed(2)}
        />
        <Slider
          label="hidden"
          value={hidden}
          min={4}
          max={24}
          step={1}
          onChange={setHidden}
          fmt={(v) => `${v}\u00d7${v}`}
        />
        <Slider
          label="noise"
          value={noise}
          min={0}
          max={0.3}
          step={0.01}
          onChange={setNoise}
          fmt={(v) => v.toFixed(2)}
        />

        <div className="grid grid-cols-3 gap-2 rounded-md border border-white/10 bg-black/40 p-2 text-center">
          <Stat label="epoch" value={stats.epoch.toString()} />
          <Stat label="loss" value={stats.loss.toFixed(3)} />
          <Stat label="acc" value={`${(stats.acc * 100).toFixed(0)}%`} />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-neon-lime/40 px-3 py-2 text-dark-fg transition-colors hover:border-neon-lime hover:text-neon-lime"
          >
            {running ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {running ? "Pause" : "Train"}
          </button>
          <button
            onClick={restart}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-white/10 px-3 py-2 text-dark-fg transition-colors hover:border-neon-cyan hover:text-neon-cyan"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
        {reduce && (
          <p className="text-[10px] text-dark-secondary/70">
            Reduced-motion on — press Train to run the live backprop loop.
          </p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-dark-secondary/70">{label}</p>
      <p className="text-neon-lime">{value}</p>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  fmt,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  fmt: (v: number) => string;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="w-16 shrink-0">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} ${fmt(value)}`}
        className="h-1 w-full cursor-pointer accent-neon-cyan"
      />
      <span className="w-10 shrink-0 text-right text-neon-cyan">
        {fmt(value)}
      </span>
    </label>
  );
}
