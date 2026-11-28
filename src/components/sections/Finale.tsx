"use client";

import dynamic from "next/dynamic";
import Section from "@/components/common/Section";

// The capstone sandbox is a heavy, client-only canvas — code-split and loaded
// on demand, with a static fallback for SEO/no-JS.
const LifeSandbox = dynamic(
  () => import("@/components/widgets/life/LifeSandbox"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 items-center justify-center rounded-xl border border-white/10 bg-dark-surface font-mono text-sm text-dark-secondary">
        loading sandbox…
      </div>
    ),
  },
);

export default function Finale() {
  return (
    <Section id="finale" title="Now make it live" eyebrow="// the sandbox">
      <p className="mb-8 max-w-2xl text-balance text-dark-secondary">
        A cellular automaton — the same math and emergence behind the rest of
        this site, in your hands. Draw cells, drop a glider gun, press play, and
        watch order fall out of simple rules. Leave your mark and it travels in
        the link.
      </p>
      <div className="rounded-2xl border border-white/10 bg-black/40 p-5 sm:p-6">
        <LifeSandbox />
      </div>
    </Section>
  );
}
