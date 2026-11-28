"use client";

export default function FilterBar({
  allTech,
  selected,
  onToggle,
  onClear,
}: {
  allTech: string[];
  selected: string[];
  onToggle: (t: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
      {allTech.map((tech) => {
        const active = selected.includes(tech);
        return (
          <button
            key={tech}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(tech)}
            className={
              "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors " +
              (active
                ? "border-neon-cyan bg-neon-cyan/10 text-neon-cyan"
                : "border-white/10 text-dark-secondary hover:border-white/30 hover:text-dark-fg")
            }
          >
            {tech}
          </button>
        );
      })}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 rounded-full border border-neon-magenta/50 px-3 py-1.5 text-sm text-neon-magenta transition-colors hover:bg-neon-magenta/10"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
