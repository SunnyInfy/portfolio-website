"use client";

import { AnimatePresence, LayoutGroup } from "framer-motion";
import type { Project } from "@/types";
import ProjectCard from "./ProjectCard";

export default function ProjectGrid({
  projects,
  onOpen,
}: {
  projects: Project[];
  onOpen?: (p: Project) => void;
}) {
  return (
    <LayoutGroup>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} onOpen={onOpen} />
          ))}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
