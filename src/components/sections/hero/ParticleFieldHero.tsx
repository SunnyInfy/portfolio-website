"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  createParticleField,
  type FieldHandle,
  type FieldParams,
} from "@/components/widgets/hero3d/particleField";

const DEFAULTS: FieldParams = { speed: 0.35, chaos: 0.45, pointer: 1 };

// Fewer points on small/low-power screens; the field still reads as dense.
function pickCount() {
  if (typeof window === "undefined") return 40000;
  const w = window.innerWidth;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (w < 640 || (mem && mem <= 4)) return 18000;
  if (w < 1024) return 36000;
  return 60000;
}

export default function ParticleFieldHero() {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<FieldHandle | null>(null);
  const [failed, setFailed] = useState(false);
  const [params, setParams] = useState<FieldParams>(DEFAULTS);

  // Mount the WebGL field (skipped entirely under reduced-motion).
  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handle = createParticleField(canvas, pickCount(), DEFAULTS);
    if (!handle) {
      setFailed(true);
      return;
    }
    handleRef.current = handle;

    const onResize = () => handle.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      handle.dispose();
      handleRef.current = null;
    };
  }, [reduce]);

  // Push slider changes into the running engine.
  useEffect(() => {
    handleRef.current?.setParams(params);
  }, [params]);

  // Pause the WebGL loop while the hero is scrolled off-screen.
  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current;
    if (!canvas || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([e]) => handleRef.current?.setActive(e.isIntersecting),
      { rootMargin: "100px" },
    );
    obs.observe(canvas);
    return () => obs.disconnect();
  }, [reduce]);

  // Track the pointer at the window level so the field reacts across the whole
  // hero without the canvas intercepting clicks on the CTAs.
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      handleRef.current?.setPointer(x, y, inside);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce]);

  const set =
    (k: keyof FieldParams) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setParams((p) => ({ ...p, [k]: Number(e.target.value) }));

  // Static fallback for reduced-motion or WebGL failure — the original backdrop.
  if (reduce || failed) {
    return (
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(60% 50% at 20% 20%, rgba(242,78,30,0.18), transparent 60%), radial-gradient(50% 50% at 80% 30%, rgba(242,168,78,0.14), transparent 60%), radial-gradient(60% 60% at 60% 90%, rgba(237,232,223,0.07), transparent 60%)",
        }}
      />
    );
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {/* Tunable math controls — the field exposes its own parameters. */}
      <div className="pointer-events-auto absolute bottom-6 right-4 z-10 w-52 rounded-lg border border-white/10 bg-dark-surface/70 p-3 font-mono text-[11px] text-dark-secondary backdrop-blur sm:right-6">
        <p className="mb-2 text-neon-cyan">field.params</p>
        <Slider
          label="flow"
          value={params.speed}
          min={0}
          max={1}
          step={0.01}
          onChange={set("speed")}
        />
        <Slider
          label="chaos"
          value={params.chaos}
          min={0}
          max={1}
          step={0.01}
          onChange={set("chaos")}
        />
        <Slider
          label="push"
          value={params.pointer}
          min={0}
          max={2}
          step={0.01}
          onChange={set("pointer")}
        />
        <p className="mt-2 text-[10px] text-dark-secondary/70">
          move the cursor to disturb the field
        </p>
      </div>
    </>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="mb-1.5 flex items-center gap-2">
      <span className="w-10 shrink-0">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        aria-label={`${label} ${value.toFixed(2)}`}
        className="h-1 w-full cursor-pointer accent-neon-cyan"
      />
      <span className="w-8 shrink-0 text-right text-neon-lime">
        {value.toFixed(2)}
      </span>
    </label>
  );
}
