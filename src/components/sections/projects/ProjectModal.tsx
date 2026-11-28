"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import type { Project } from "@/types";
import { GithubIcon } from "@/components/common/BrandIcons";
import { useScrollLock } from "@/lib/hooks/useScrollLock";

export default function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  useScrollLock(project !== null);

  useEffect(() => {
    if (!project) return;
    triggerRef.current = document.activeElement as HTMLElement;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") trapFocus(e);
    };
    const trapFocus = (e: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    // Move focus into the panel.
    const t = window.setTimeout(() => {
      panelRef.current
        ?.querySelector<HTMLElement>("button, a[href]")
        ?.focus();
    }, 50);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
      triggerRef.current?.focus();
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-0 sm:p-6">
            <motion.div
              ref={panelRef}
              layoutId={project.id}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              onClick={(e) => e.stopPropagation()}
              style={{ borderRadius: 16 }}
              className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto border border-white/10 bg-dark-surface sm:h-auto sm:max-h-[85vh]"
            >
              <div className="flex aspect-[3/1] items-end bg-gradient-to-br from-neon-cyan/25 via-dark-surface to-dark-bg p-5">
                <span className="font-mono text-xs text-dark-fg/70">
                  {project.id}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-md bg-black/40 text-dark-fg hover:text-neon-magenta"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="space-y-5 p-6">
                <div>
                  <h2
                    id="project-modal-title"
                    className="text-2xl font-bold"
                  >
                    {project.title}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-dark-secondary">
                    {project.role} · {project.timeline}
                  </p>
                </div>

                <p className="text-dark-secondary">{project.longDescription}</p>

                <div>
                  <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-dark-secondary">
                    Key features
                  </h3>
                  <ul className="space-y-1 text-sm">
                    {project.keyFeatures.map((f) => (
                      <li key={f} className="flex gap-2">
                        <span className="text-neon-lime">▹</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <ul className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-dark-secondary"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-3 pt-2">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm hover:border-neon-cyan hover:text-neon-cyan"
                    >
                      <GithubIcon className="h-4 w-4" />
                      GitHub
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-neon-cyan px-4 py-2 text-sm font-medium text-dark-bg hover:shadow-neon-cyan"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Live demo
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
