"use client";

import dynamic from "next/dynamic";

const loading = () => (
  <div className="flex h-[60vh] min-h-[360px] items-center justify-center font-mono text-sm text-dark-secondary">
    rendering…
  </div>
);

const CrystalObject = dynamic(
  () => import("@/components/widgets/particle/CrystalObject"),
  { ssr: false, loading },
);
const ChromeObject = dynamic(
  () => import("@/components/widgets/particle/ChromeObject"),
  { ssr: false, loading },
);
const ExplodedView = dynamic(
  () => import("@/components/widgets/particle/ExplodedView"),
  { ssr: false, loading },
);

export function ExplodeScene() {
  return (
    <ExplodedView
      debug
      theme="gallery"
      titleClassName="h-display"
      intro={{
        title: "One system.",
        body: "Scroll to break it open. Drag the crystal to pull it apart.",
      }}
      outro={{ title: "Whole again.", body: "Four obsessions, one craft." }}
      sections={[
        {
          id: "math",
          title: "Math",
          body: "Fields, attractors, and the shapes hiding in equations.",
          color: "#d9c3a0",
        },
        {
          id: "chess",
          title: "Chess",
          body: "Search, evaluation, and the beauty of a forced line.",
          color: "#c9998a",
        },
        {
          id: "ai",
          title: "AI tools",
          body: "Models that learn in the browser, in front of you.",
          color: "#c8ccd2",
        },
        {
          id: "automation",
          title: "Automation",
          body: "Pipelines that run themselves while I sleep.",
          color: "#a8865b",
        },
      ]}
    />
  );
}

export function CrystalScene() {
  return <CrystalObject />;
}

export function ChromeScene() {
  return <ChromeObject />;
}
