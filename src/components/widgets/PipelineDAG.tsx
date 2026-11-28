"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Play, RotateCcw } from "lucide-react";
import { autoNodes, PLAYBACK_SCALE } from "./pipeline/pipelineData";

const NODE_W = 108;
const NODE_H = 46;
const COL_GAP = 108;
const LANE_GAP = 74;
const PAD_X = 16;
const PAD_Y = 16;
const VW = PAD_X * 2 + 5 * COL_GAP + NODE_W;
const VH = PAD_Y * 2 + 2 * LANE_GAP + NODE_H;

const nx = (col: number) => PAD_X + col * COL_GAP;
const ny = (lane: number) => PAD_Y + lane * LANE_GAP;

type NodeStatus = "idle" | "run" | "ok";

export default function PipelineDAG() {
  const reduce = useReducedMotion();

  // Topological schedule: each job starts when its dependencies finish.
  const { schedule, total } = useMemo(() => {
    const sched: Record<string, { start: number; end: number }> = {};
    const byId = Object.fromEntries(autoNodes.map((n) => [n.id, n]));
    const resolve = (id: string): { start: number; end: number } => {
      if (sched[id]) return sched[id];
      const n = byId[id];
      const start = n.deps.length
        ? Math.max(...n.deps.map((d) => resolve(d).end))
        : 0;
      const end = start + n.ms * PLAYBACK_SCALE;
      sched[id] = { start, end };
      return sched[id];
    };
    autoNodes.forEach((n) => resolve(n.id));
    const tot = Math.max(...Object.values(sched).map((s) => s.end));
    return { schedule: sched, total: tot };
  }, []);

  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const startRef = useRef(0);

  const run = () => {
    startRef.current = performance.now();
    setElapsed(0);
    setRunning(true);
  };

  // Auto-run once when the widget mounts (it is lazy-loaded on scroll).
  useEffect(() => {
    run();
  }, []);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const loop = () => {
      const t = performance.now() - startRef.current;
      if (t >= total) {
        setElapsed(total);
        setRunning(false);
        return;
      }
      setElapsed(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, total]);

  const statusOf = (id: string): NodeStatus => {
    const s = schedule[id];
    if (elapsed >= s.end) return "ok";
    if (elapsed >= s.start) return "run";
    return "idle";
  };

  const done = !running && elapsed >= total;
  const log = autoNodes
    .filter((n) => elapsed >= schedule[n.id].end)
    .sort((a, b) => schedule[a.id].end - schedule[b.id].end)
    .slice(-5);

  const edges = autoNodes.flatMap((n) =>
    n.deps.map((d) => {
      const src = autoNodes.find((x) => x.id === d)!;
      const sx = nx(src.col) + NODE_W;
      const sy = ny(src.lane) + NODE_H / 2;
      const tx = nx(n.col);
      const ty = ny(n.lane) + NODE_H / 2;
      const active = statusOf(d) === "ok" && statusOf(n.id) !== "ok";
      return {
        key: `${d}-${n.id}`,
        d: `M ${sx} ${sy} C ${sx + 44} ${sy}, ${tx - 44} ${ty}, ${tx} ${ty}`,
        active,
      };
    }),
  );

  return (
    <div className="flex h-80 flex-col rounded-xl border border-white/10 bg-black/60 p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-xs text-dark-secondary">
          deploy.yml · {running ? "running" : done ? "passed" : "idle"}
        </p>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-neon-lime">{(elapsed / 1000).toFixed(1)}s</span>
          <button
            onClick={run}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded border border-white/10 px-2 py-1 text-dark-fg transition-colors hover:border-neon-cyan hover:text-neon-cyan disabled:opacity-40"
          >
            {running ? (
              <Play className="h-3 w-3" />
            ) : (
              <RotateCcw className="h-3 w-3" />
            )}
            {running ? "running" : "re-run"}
          </button>
        </div>
      </div>

      {/* DAG (fixed coordinate space; scrolls horizontally on narrow screens). */}
      <div className="min-h-0 flex-1 overflow-x-auto">
        <div className="relative mx-auto" style={{ width: VW, height: VH }}>
          <svg
            width={VW}
            height={VH}
            viewBox={`0 0 ${VW} ${VH}`}
            className="absolute inset-0"
            aria-hidden
          >
            {edges.map((e) => (
              <path
                key={e.key}
                d={e.d}
                fill="none"
                strokeWidth={e.active ? 2 : 1.5}
                stroke={e.active ? "#00d4ff" : "rgba(255,255,255,0.12)"}
                strokeDasharray={e.active && !reduce ? "6 6" : undefined}
                className={e.active && !reduce ? "dag-flow" : undefined}
              />
            ))}
          </svg>

          {autoNodes.map((n) => {
            const st = statusOf(n.id);
            const s = schedule[n.id];
            const frac =
              st === "run"
                ? (elapsed - s.start) / (s.end - s.start)
                : st === "ok"
                  ? 1
                  : 0;
            const Icon = n.icon;
            const ring =
              st === "ok"
                ? "border-neon-lime/70"
                : st === "run"
                  ? "border-neon-cyan"
                  : "border-white/10";
            return (
              <div
                key={n.id}
                className={`absolute flex flex-col justify-center rounded-lg border bg-dark-surface px-2.5 py-1.5 ${ring} ${
                  st === "run" && !reduce ? "shadow-neon-cyan" : ""
                }`}
                style={{
                  left: nx(n.col),
                  top: ny(n.lane),
                  width: NODE_W,
                  height: NODE_H,
                }}
              >
                <div className="flex items-center gap-1.5">
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      st === "ok"
                        ? "text-neon-lime"
                        : st === "run"
                          ? "text-neon-cyan"
                          : "text-dark-secondary"
                    }`}
                  />
                  <span className="truncate text-[11px] font-medium text-dark-fg">
                    {n.label}
                  </span>
                  {st === "ok" && (
                    <span className="ml-auto text-[11px] text-neon-lime">
                      ✓
                    </span>
                  )}
                </div>
                <div className="mt-1 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-neon-cyan transition-[width] duration-150"
                    style={{ width: `${Math.round(frac * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live run log. */}
      <div className="mt-3 h-14 overflow-hidden rounded-md border border-white/10 bg-black/50 px-3 py-1.5 font-mono text-[10px] leading-tight text-dark-secondary">
        {log.map((n) => (
          <div key={n.id} className="flex gap-2">
            <span className="text-neon-lime">✓</span>
            <span className="text-dark-fg">{n.label}</span>
            <span className="ml-auto">{n.ms}ms</span>
          </div>
        ))}
        {done && <div className="text-neon-lime">● deploy preview ready</div>}
      </div>

      <style jsx>{`
        .dag-flow {
          animation: dag-dash 0.6s linear infinite;
        }
        @keyframes dag-dash {
          to {
            stroke-dashoffset: -12;
          }
        }
      `}</style>
    </div>
  );
}
