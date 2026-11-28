"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Play, Pause, RotateCcw, Shuffle, Eraser, Link2 } from "lucide-react";
import { useInView } from "@/lib/hooks/useInView";
import {
  COLS,
  ROWS,
  emptyGrid,
  step,
  randomize,
  stamp,
  encode,
  decode,
  population,
  PATTERNS,
} from "@/components/widgets/life/life";

export default function LifeSandbox() {
  const reduce = useReducedMotion();
  const { ref: viewRef, inView } = useInView<HTMLDivElement>();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<Uint8Array>(emptyGrid());
  const nextRef = useRef<Uint8Array>(emptyGrid());
  const ageRef = useRef<Uint16Array>(new Uint16Array(COLS * ROWS));
  const cellRef = useRef(12);
  const paintRef = useRef<{ drawing: boolean; value: number }>({
    drawing: false,
    value: 1,
  });

  const [playing, setPlaying] = useState(false);
  const [intervalMs, setIntervalMs] = useState(90);
  const [erase, setErase] = useState(false);
  const [pop, setPop] = useState(0);
  const [note, setNote] = useState<string | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const cell = cellRef.current;
    const grid = gridRef.current;
    const age = ageRef.current;
    ctx.save();
    ctx.scale(canvas.width / (cell * COLS), canvas.height / (cell * ROWS));
    ctx.fillStyle = "#07090e";
    ctx.fillRect(0, 0, cell * COLS, cell * ROWS);
    for (let i = 0; i < grid.length; i++) {
      if (!grid[i]) continue;
      const c = i % COLS;
      const r = (i / COLS) | 0;
      // Young cells read cyan, older cells drift toward magenta: a sense of age.
      const a = Math.min(age[i], 40) / 40;
      const rr = Math.round(0 + a * 255);
      const gg = Math.round(212 - a * 212);
      const bb = Math.round(255 - a * 145);
      ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      ctx.fillRect(c * cell + 0.5, r * cell + 0.5, cell - 1, cell - 1);
    }
    ctx.restore();
  }, []);

  const resize = useCallback(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const width = wrap.clientWidth;
    const cell = Math.max(6, Math.floor(width / COLS));
    cellRef.current = cell;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${cell * COLS}px`;
    canvas.style.height = `${cell * ROWS}px`;
    canvas.width = cell * COLS * dpr;
    canvas.height = cell * ROWS * dpr;
    draw();
  }, [draw]);

  // Initial board: a shared mark from the URL, else a lively glider gun.
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1)).get("life");
    const loaded = hash ? decode(hash) : null;
    if (loaded) {
      gridRef.current = loaded;
      setNote("someone left this pattern — press play");
    } else {
      stamp(gridRef.current, PATTERNS["glider gun"], 6, 10);
    }
    setPop(population(gridRef.current));
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [resize]);

  // Simulation loop (runs only while on-screen).
  useEffect(() => {
    if (!playing || !inView) return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last >= intervalMs) {
        last = now;
        const cur = gridRef.current;
        const nxt = nextRef.current;
        step(cur, nxt);
        const age = ageRef.current;
        for (let i = 0; i < nxt.length; i++) age[i] = nxt[i] ? age[i] + 1 : 0;
        gridRef.current = nxt;
        nextRef.current = cur;
        setPop(population(nxt));
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView, intervalMs, draw]);

  // Auto-play once the sandbox scrolls into view (unless reduced-motion).
  const autoPlayed = useRef(false);
  useEffect(() => {
    if (inView && !reduce && !autoPlayed.current) {
      autoPlayed.current = true;
      setPlaying(true);
    }
  }, [inView, reduce]);

  const cellFromEvent = (e: React.PointerEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * COLS);
    const r = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return r * COLS + c;
  };

  const paintAt = (i: number, value: number) => {
    gridRef.current[i] = value;
    ageRef.current[i] = value ? 1 : 0;
    setPop(population(gridRef.current));
    draw();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const i = cellFromEvent(e);
    if (i == null) return;
    const value = erase ? 0 : 1;
    paintRef.current = { drawing: true, value };
    (e.target as Element).setPointerCapture?.(e.pointerId);
    paintAt(i, value);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!paintRef.current.drawing) return;
    const i = cellFromEvent(e);
    if (i != null) paintAt(i, paintRef.current.value);
  };

  const endPaint = () => {
    paintRef.current.drawing = false;
  };

  const clear = () => {
    gridRef.current = emptyGrid();
    ageRef.current = new Uint16Array(COLS * ROWS);
    setPop(0);
    setNote(null);
    draw();
  };

  const seedRandom = () => {
    randomize(gridRef.current);
    ageRef.current = new Uint16Array(COLS * ROWS);
    setPop(population(gridRef.current));
    draw();
  };

  const place = (name: string) => {
    stamp(gridRef.current, PATTERNS[name], (COLS / 2) | 0, (ROWS / 2) | 0);
    setPop(population(gridRef.current));
    draw();
  };

  const leaveMark = async () => {
    const code = encode(gridRef.current);
    const url = `${window.location.origin}${window.location.pathname}#life=${code}`;
    window.history.replaceState(null, "", `#life=${code}`);
    try {
      await navigator.clipboard.writeText(url);
      setNote("link copied — your pattern lives in the URL");
    } catch {
      setNote("your pattern is in the URL — copy the address to share");
    }
  };

  return (
    <div ref={viewRef} className="flex flex-col gap-4">
      <div ref={wrapRef} className="overflow-x-auto">
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPaint}
          onPointerLeave={endPaint}
          className="mx-auto block touch-none rounded-lg ring-1 ring-white/10"
          aria-label="Game of Life grid — draw cells and press play"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-dark-secondary">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded border border-neon-lime/40 px-2.5 py-1.5 text-dark-fg transition-colors hover:border-neon-lime hover:text-neon-lime"
        >
          {playing ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
          {playing ? "pause" : "play"}
        </button>
        <button
          onClick={seedRandom}
          className="inline-flex items-center gap-1.5 rounded border border-white/10 px-2.5 py-1.5 text-dark-fg transition-colors hover:border-neon-cyan hover:text-neon-cyan"
        >
          <Shuffle className="h-3.5 w-3.5" /> random
        </button>
        <button
          onClick={clear}
          className="inline-flex items-center gap-1.5 rounded border border-white/10 px-2.5 py-1.5 text-dark-fg transition-colors hover:border-neon-cyan hover:text-neon-cyan"
        >
          <RotateCcw className="h-3.5 w-3.5" /> clear
        </button>
        <button
          onClick={() => setErase((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 transition-colors ${
            erase
              ? "border-neon-magenta text-neon-magenta"
              : "border-white/10 text-dark-fg hover:border-neon-cyan"
          }`}
        >
          <Eraser className="h-3.5 w-3.5" /> {erase ? "erasing" : "erase"}
        </button>

        <span className="mx-1 text-dark-secondary/50">|</span>
        {Object.keys(PATTERNS).map((name) => (
          <button
            key={name}
            onClick={() => place(name)}
            className="rounded border border-white/10 px-2 py-1.5 text-dark-fg transition-colors hover:border-neon-cyan hover:text-neon-cyan"
          >
            {name}
          </button>
        ))}

        <label className="ml-auto flex items-center gap-2">
          <span>speed</span>
          <input
            type="range"
            min={20}
            max={300}
            step={10}
            value={320 - intervalMs}
            onChange={(e) => setIntervalMs(320 - Number(e.target.value))}
            aria-label="simulation speed"
            className="h-1 w-24 cursor-pointer accent-neon-cyan"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
        <button
          onClick={leaveMark}
          className="inline-flex items-center gap-1.5 rounded-md bg-neon-cyan/90 px-3 py-2 font-medium text-dark-bg transition-colors hover:bg-neon-cyan"
        >
          <Link2 className="h-3.5 w-3.5" /> leave your mark
        </button>
        <span className="text-dark-secondary">
          population <span className="text-neon-lime">{pop}</span>
        </span>
        {note && <span className="text-neon-cyan">{note}</span>}
        {reduce && !playing && (
          <span className="text-dark-secondary/70">
            reduced-motion — press play to run
          </span>
        )}
      </div>
      <p className="font-mono text-[10px] text-dark-secondary/60">
        a mark is a pattern encoded in the link. nothing else is kept.
      </p>
    </div>
  );
}
