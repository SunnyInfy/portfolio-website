import Section from "@/components/common/Section";

export default function About() {
  return (
    <Section id="about" title="About" eyebrow="// whoami">
      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <div className="space-y-4 text-lg text-dark-secondary">
          <p>
            I build at the intersection of{" "}
            <span className="text-dark-fg">
              mathematics, AI, and automation
            </span>{" "}
            — systems that reason, learn, and run themselves. Chess engines,
            neural nets, generative fields, and pipelines that do the boring
            work so I don&apos;t have to.
          </p>
          <p>
            This site is the proof, not a brochure. The widgets aren&apos;t
            screenshots — they&apos;re the real thing running in your browser: a
            search algorithm, live backpropagation, a cellular automaton. Built
            on a performance-first Next.js foundation that stays fast while it
            shows off.
          </p>
          <p className="font-mono text-sm text-dark-secondary/70">
            {/* TODO: replace with your real background once IDENTITY.md is filled in. */}
            [ placeholder bio — swap in your real story, school/work, and what
            you are building now ]
          </p>
        </div>
        <ul className="space-y-3 rounded-xl border border-white/10 bg-dark-surface p-6 font-mono text-sm">
          <li className="flex justify-between">
            <span className="text-dark-secondary">builds</span>
            <span className="text-neon-cyan">Systems & tools</span>
          </li>
          <li className="flex justify-between">
            <span className="text-dark-secondary">focus</span>
            <span className="text-neon-magenta">Math · AI · Automation</span>
          </li>
          <li className="flex justify-between">
            <span className="text-dark-secondary">plays</span>
            <span className="text-neon-cyan">Chess</span>
          </li>
          <li className="flex justify-between">
            <span className="text-dark-secondary">status</span>
            <span className="text-neon-lime">open to work</span>
          </li>
        </ul>
      </div>
    </Section>
  );
}
