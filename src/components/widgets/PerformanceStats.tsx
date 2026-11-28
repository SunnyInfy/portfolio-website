"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { stats, statusColor, type Stat } from "./stats/statsData";
import { cn } from "@/lib/utils";

function useCountUp(target: number, run: boolean, decimals = 0) {
  const [value, setValue] = useState(run ? 0 : target);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!run) return;
    if (reduce) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Number((target * eased).toFixed(decimals)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, reduce, decimals]);
  return value;
}

function StatCard({ stat, run }: { stat: Stat; run: boolean }) {
  const value = useCountUp(stat.value, run, stat.decimals ?? 0);
  const Icon = stat.icon;
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-xl border border-white/10 bg-dark-surface p-5",
        stat.span && "sm:col-span-2",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-dark-secondary">
          {stat.label}
        </span>
        <Icon className={cn("h-4 w-4", statusColor[stat.status])} />
      </div>
      <div className={cn("mt-4 font-mono text-3xl font-bold", statusColor[stat.status])}>
        {value.toFixed(stat.decimals ?? 0)}
        <span className="text-lg text-dark-secondary">{stat.suffix}</span>
      </div>
    </div>
  );
}

export default function PerformanceStats() {
  const [run, setRun] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Start the count-up when the grid scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRun(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <StatCard key={stat.id} stat={stat} run={run} />
      ))}
    </div>
  );
}
