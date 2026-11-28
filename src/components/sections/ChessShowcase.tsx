"use client";

import dynamic from "next/dynamic";
import Section from "@/components/common/Section";

// Heavy WebGL/Three.js scene — code-split into its own section, loaded on demand.
const ParticleChess = dynamic(
  () => import("@/components/widgets/chess/ParticleChess"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[60vh] max-h-[620px] min-h-[380px] items-center justify-center rounded-2xl border border-white/10 bg-dark-surface font-mono text-sm text-dark-secondary">
        summoning particles…
      </div>
    ),
  },
);

export default function ChessShowcase() {
  return (
    <Section
      id="chess"
      title="Particles, in play"
      eyebrow="// holographic chess"
    >
      <p className="mb-8 max-w-2xl text-balance text-dark-secondary">
        Thousands of points, held in the shape of a chess piece. Pick a piece
        and the cloud morphs into it; drag to spin it; move your cursor and the
        particles scatter like the whole thing is made of light.
      </p>
      <ParticleChess />
    </Section>
  );
}
