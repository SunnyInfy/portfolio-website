"use client";

import dynamic from "next/dynamic";
import { buildMug } from "@/components/widgets/mug/mugShape";

const ParticleObject = dynamic(
  () => import("@/components/widgets/particle/ParticleObject"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[60vh] min-h-[360px] items-center justify-center font-mono text-sm text-dark-secondary">
        brewing particles…
      </div>
    ),
  },
);

export default function MugScene() {
  // Sway instead of spin so the handle stays in profile (front-on it reads as a tube).
  return (
    <ParticleObject
      shapes={{ mug: buildMug }}
      labels={{ mug: "Coffee mug" }}
      flatKeys={["mug"]}
    />
  );
}
