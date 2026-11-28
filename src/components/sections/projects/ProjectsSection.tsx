"use client";

import { useState } from "react";
import Section from "@/components/common/Section";
import type { Project } from "@/types";
import { useProjectFilters } from "@/lib/hooks/useProjectFilters";
import FilterBar from "./FilterBar";
import ProjectGrid from "./ProjectGrid";
import ProjectModal from "./ProjectModal";

export default function ProjectsSection() {
  const { selected, allTech, visible, toggle, clear } = useProjectFilters();
  const [active, setActive] = useState<Project | null>(null);

  return (
    <Section id="projects" title="Projects" eyebrow="// selected work">
      <FilterBar
        allTech={allTech}
        selected={selected}
        onToggle={toggle}
        onClear={clear}
      />

      {visible.length > 0 ? (
        <ProjectGrid projects={visible} onOpen={setActive} />
      ) : (
        <div className="rounded-xl border border-white/10 bg-dark-surface p-12 text-center">
          <p className="text-dark-secondary">
            No projects match these filters.
          </p>
          <button
            type="button"
            onClick={clear}
            className="mt-4 rounded-full border border-neon-cyan px-4 py-1.5 text-sm text-neon-cyan hover:bg-neon-cyan/10"
          >
            Clear filters
          </button>
        </div>
      )}

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </Section>
  );
}
