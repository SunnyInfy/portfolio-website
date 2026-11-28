"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { INITIAL_LORENZ, stepLorenz, type LorenzState } from "./canvas/lorenz";

const NEON = ["#00d4ff", "#ff006e", "#00ff41"];

export default function CanvasVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let state: LorenzState = { ...INITIAL_LORENZ };
    const points: LorenzState[] = [];
    const MAX_POINTS = 1400;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const steps = reduce ? 1 : Math.round(3 * speed);
      for (let i = 0; i < steps; i++) {
        state = stepLorenz(state, 0.006);
        points.push({ ...state });
        if (points.length > MAX_POINTS) points.shift();
      }

      ctx.fillStyle = "rgba(7, 9, 14, 0.18)";
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) / 60;

      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        const t = i / points.length;
        const color = NEON[Math.floor(t * NEON.length) % NEON.length];
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.15 + t * 0.7;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + p0.x * scale, cy + p0.z * scale - h * 0.4);
        ctx.lineTo(cx + p1.x * scale, cy + p1.z * scale - h * 0.4);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!reduce) raf = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [speed, reduce]);

  return (
    <div className="flex h-80 flex-col overflow-hidden rounded-xl border border-white/10 bg-black/60">
      <canvas ref={canvasRef} className="w-full flex-1" aria-label="Lorenz attractor visualization" />
      <div className="flex items-center gap-3 border-t border-white/10 bg-dark-surface px-4 py-2 text-xs text-dark-secondary">
        <label htmlFor="speed" className="font-mono">
          speed
        </label>
        <input
          id="speed"
          type="range"
          min={0.25}
          max={3}
          step={0.25}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="flex-1 accent-neon-cyan"
        />
        <span className="w-10 text-right font-mono text-neon-cyan">{speed.toFixed(2)}x</span>
      </div>
    </div>
  );
}
