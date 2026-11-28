"use client";

import dynamic from "next/dynamic";
import Section from "@/components/common/Section";
import Terminal from "@/components/widgets/Terminal";
import PerformanceStats from "@/components/widgets/PerformanceStats";

// Heavy, client-only widgets are code-split out of the initial bundle.
const CanvasVisualizer = dynamic(
  () => import("@/components/widgets/CanvasVisualizer"),
  { ssr: false, loading: () => <WidgetSkeleton label="loading canvas…" /> },
);
const PipelineDAG = dynamic(() => import("@/components/widgets/PipelineDAG"), {
  ssr: false,
  loading: () => <WidgetSkeleton label="loading pipeline…" />,
});
const NeuralPlayground = dynamic(
  () => import("@/components/widgets/neural/NeuralPlayground"),
  { ssr: false, loading: () => <WidgetSkeleton label="loading network…" /> },
);

function WidgetSkeleton({ label }: { label: string }) {
  return (
    <div className="flex h-80 items-center justify-center rounded-xl border border-white/10 bg-dark-surface font-mono text-sm text-dark-secondary">
      {label}
    </div>
  );
}

export default function Playground() {
  return (
    <Section id="playground" title="Playground" eyebrow="// interactive">
      <div className="grid gap-6 lg:grid-cols-2">
        <Terminal />
        <CanvasVisualizer />
        <PipelineDAG />
        <div className="rounded-xl border border-white/10 bg-black/40 p-5">
          <p className="mb-4 font-mono text-xs text-dark-secondary">
            web-vitals · live
          </p>
          <PerformanceStats />
        </div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-5 lg:col-span-2">
          <p className="mb-4 font-mono text-xs text-dark-secondary">
            neural net · a live MLP learning a boundary via backprop, on-device
          </p>
          <NeuralPlayground />
        </div>
      </div>
    </Section>
  );
}
