"use client";

import { motion } from "framer-motion";
import type { Project } from "@/types";
import { accentFor } from "@/lib/colors";

const gradients: Record<string, string> = {
  cyan: "from-neon-cyan/30 via-dark-surface to-dark-bg",
  magenta: "from-neon-magenta/30 via-dark-surface to-dark-bg",
  lime: "from-neon-lime/30 via-dark-surface to-dark-bg",
};
const tagColor: Record<string, string> = {
  cyan: "text-neon-cyan border-neon-cyan/40",
  magenta: "text-neon-magenta border-neon-magenta/40",
  lime: "text-neon-lime border-neon-lime/40",
};

export default function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen?: (p: Project) => void;
}) {
  const accent = accentFor(project.id);

  return (
    <motion.article
      layout
      layoutId={project.id}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      role="button"
      tabIndex={0}
      onClick={() => onOpen?.(project)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen?.(project);
        }
      }}
      style={{ borderRadius: 16 }}
      className="group cursor-pointer overflow-hidden border border-white/10 bg-dark-surface outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan"
    >
      {/* Gradient banner stands in for a real screenshot (swap for next/image). */}
      <div
        className={`relative flex aspect-[3/2] items-end bg-gradient-to-br ${gradients[accent]} p-4`}
      >
        {project.featured && (
          <span className="absolute right-3 top-3 rounded-full border border-neon-lime/50 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-neon-lime">
            featured
          </span>
        )}
        <span className="font-mono text-xs text-dark-fg/70">
          {project.id}
        </span>
      </div>
      <div className="space-y-3 p-5">
        <h3 className="text-lg font-semibold">{project.title}</h3>
        <p className="line-clamp-2 text-sm text-dark-secondary">
          {project.description}
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 4).map((tech) => (
            <li
              key={tech}
              className={`rounded-full border bg-white/5 px-2 py-0.5 text-[11px] ${tagColor[accent]}`}
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}
