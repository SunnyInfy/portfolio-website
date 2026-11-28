"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storyChapters, storyIntro, storyOutro } from "@/lib/data/story";
import { cn } from "@/lib/utils";

const CoffeeScene = dynamic(
  () => import("@/components/widgets/coffee/CoffeeScene"),
  {
    ssr: false,
  },
);

const POSTER =
  "radial-gradient(60% 50% at 50% 55%, rgba(122,107,93,0.35), transparent 70%), #0f0d0b";

export default function CoffeeStory() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setReduced(reduce);

    const ctx = gsap.context(() => {
      // Whole page drives the pour: top = full cup, bottom = empty.
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          progress.current = self.progress;
        },
        onRefresh: (self) => {
          progress.current = self.progress;
        },
      });
      if (reduce) return;
      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((el) => {
        const items = el.querySelectorAll("[data-reveal] > *");
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        tl.fromTo(
          items,
          { autoAlpha: 0, y: 48 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: 0.04,
            duration: 0.3,
            ease: "power2.out",
          },
        );
        tl.to(
          items,
          {
            autoAlpha: 0,
            y: -40,
            stagger: 0.03,
            duration: 0.25,
            ease: "power2.in",
          },
          0.72,
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="relative">
      <div
        ref={stage}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: POSTER }}
      >
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          <CoffeeScene
            progress={progress}
            reducedMotion={reduced}
            text={storyIntro.title}
            hostRef={stage}
            onReady={() => setReady(true)}
          />
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[1] bg-[linear-gradient(to_top,rgba(15,13,11,0.92),rgba(15,13,11,0.4)_42%,transparent_68%)] md:bg-[linear-gradient(to_right,rgba(15,13,11,0.88),rgba(15,13,11,0.4)_38%,transparent_60%)]"
      />

      <div className="relative z-10">
        <section className="flex min-h-[100svh] items-end px-6 pb-[12vh] md:px-[8vw]">
          <div className="max-w-xl">
            <p className="eyebrow">{storyIntro.kicker}</p>
            <h1 className="h-display mt-4 text-5xl text-dark-fg sm:text-7xl">
              {storyIntro.title}
            </h1>
            <p className="mt-5 max-w-sm text-base text-dark-secondary">
              {storyIntro.body}
            </p>
            <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.14em] text-dark-secondary">
              ↓ scroll
            </p>
          </div>
        </section>

        {storyChapters.map((ch) => (
          <section
            key={ch.kicker}
            data-chapter
            className="flex min-h-[110svh] items-end px-6 pb-[14vh] md:items-center md:px-[8vw] md:pb-0"
          >
            <div data-reveal className="max-w-md">
              <p className="eyebrow">{ch.kicker}</p>
              <h2 className="h-display mt-4 text-4xl text-dark-fg sm:text-5xl">
                {ch.title}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-dark-secondary">
                {ch.body}
              </p>
            </div>
          </section>
        ))}

        <section className="flex min-h-[100svh] items-end px-6 pb-[16vh] md:items-center md:px-[8vw] md:pb-0">
          <div className="max-w-md">
            <p className="eyebrow">{storyOutro.kicker}</p>
            <h2 className="h-display mt-4 text-4xl text-dark-fg sm:text-5xl">
              {storyOutro.title}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-dark-secondary">
              {storyOutro.body}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/#projects" className="btn-hairline">
                See the work
              </a>
              <a href="/#contact" className="btn-primary">
                Start a conversation
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
