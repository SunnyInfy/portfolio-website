"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Mail } from "lucide-react";
import dynamic from "next/dynamic";

// Heavy WebGL scene: loaded on demand, never server-rendered. Its own component
// falls back to a static gradient under reduced-motion or WebGL failure.
const ParticleFieldHero = dynamic(
  () => import("@/components/sections/hero/ParticleFieldHero"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(60% 50% at 20% 20%, rgba(242,78,30,0.16), transparent 60%), radial-gradient(50% 50% at 80% 30%, rgba(242,168,78,0.12), transparent 60%), radial-gradient(60% 60% at 60% 90%, rgba(237,232,223,0.06), transparent 60%)",
        }}
      />
    ),
  },
);

export default function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: "easeOut" as const },
        };

  const specs = [
    { k: "Drivetrain", v: "React · TypeScript · Next" },
    { k: "Render", v: "WebGL · Three · Canvas" },
    { k: "Intelligence", v: "On-device MLP · search" },
    { k: "Automation", v: "n8n · CI/CD" },
  ];

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden"
    >
      {/* Interactive GPU particle field (the "math" theme). */}
      <ParticleFieldHero />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <motion.div
          {...rise(0)}
          className="mb-10 flex items-baseline gap-4 border-t border-dark-line pt-5"
        >
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-ember">
            01
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-dark-secondary">
            — the line
          </span>
        </motion.div>

        <div className="max-w-4xl">
          <motion.p {...rise(0.05)} className="eyebrow mb-6">
            math · chess · <span className="text-bone">ai</span> · automation
          </motion.p>

          <motion.h1
            {...rise(0.12)}
            className="h-display text-[clamp(2.6rem,8vw,7rem)]"
          >
            I build systems that <em>think.</em>
          </motion.h1>

          <motion.p
            {...rise(0.2)}
            className="mt-8 max-w-2xl text-balance text-lg leading-relaxed text-dark-secondary"
          >
            {/* TODO: replace [Your name] once IDENTITY.md is filled in. */}
            <span className="text-bone">[Your name]</span> — I work where
            mathematics, AI, and automation meet the browser. Every interactive
            piece on this page is a real system I built: a GPU particle field, a
            chess engine rendered in light, a neural net training live, and a
            pipeline that runs itself.
          </motion.p>

          <motion.div {...rise(0.28)} className="mt-10 flex flex-wrap gap-3">
            <a href="#playground" className="btn-hairline btn-primary group">
              See it think
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="#contact" className="btn-hairline">
              <Mail className="h-3.5 w-3.5" />
              Get in touch
            </a>
          </motion.div>
        </div>

        {/* Spec-sheet strip — engineering-editorial signature. */}
        <motion.div
          {...rise(0.36)}
          className="mt-14 grid max-w-4xl grid-cols-2 gap-px border border-dark-line bg-dark-line sm:grid-cols-4"
        >
          {specs.map((s) => (
            <div key={s.k} className="bg-dark-bg px-4 py-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-dark-secondary">
                {s.k}
              </div>
              <div className="mt-2 text-sm font-medium text-bone">{s.v}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
