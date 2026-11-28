import Section from "@/components/common/Section";
import { skillGroups } from "@/lib/data/skills";
import { accentFor } from "@/lib/colors";
import { cn } from "@/lib/utils";

const accentText: Record<string, string> = {
  cyan: "text-neon-cyan border-neon-cyan/40",
  magenta: "text-neon-magenta border-neon-magenta/40",
  lime: "text-neon-lime border-neon-lime/40",
};

export default function Skills() {
  return (
    <Section id="skills" title="Skills" eyebrow="// stack">
      <div className="grid gap-6 sm:grid-cols-2">
        {skillGroups.map((group) => (
          <div
            key={group.category}
            className="rounded-xl border border-white/10 bg-dark-surface p-6"
          >
            <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-dark-secondary">
              {group.category}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className={cn(
                    "rounded-full border bg-white/5 px-3 py-1 text-sm",
                    accentText[accentFor(item)],
                  )}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
