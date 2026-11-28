# Phase 3: Project Showcase — Quick Start

**TL;DR:** Build a Projects section — typed data → responsive grid of cards → tech filtering
(AND logic) → accessible detail modal. 4 plans, 3 waves, ~8-12 hours total.

---

## 5-Minute Overview

Phase 3 turns the ROADMAP "Project Showcase" scope into a working, interactive section on
the home page. It has four moving parts, built in dependency order:

1. **Data (Plan 01)** — A `Project` type and 6 sample projects in `src/lib/data/projects.ts`,
   with local images in `public/projects/`. Pure selector helpers (`getAllTechnologies`,
   `filterByTech`, `getSortedProjects`) power everything downstream.

2. **Grid (Plan 02)** — `ProjectCard` + `ProjectGrid` render the data in a 3/2/1-column
   responsive grid with `next/image` (lazy, no layout shift) and neon hover effects. Cards
   carry a `layoutId` so the modal can expand from them later.

3. **Filtering (Plan 03)** — `FilterBar` + `useProjectFilters` add multi-select **AND** tech
   filtering with Framer Motion `layout` + `AnimatePresence` reorder animation and an empty
   state.

4. **Modal (Plan 04)** — `ProjectModal` opens on card click with a shared-element `layoutId`
   expand, full project details, external links, focus trap, scroll lock, and Escape/backdrop
   dismissal.

---

## Execution Paths

### Sequential (safest)
`03-01` → `03-02` → `03-03` → `03-04`. Each plan builds cleanly on the last.

### Parallel (faster)
`03-01` → `03-02`, then `03-03` **and** `03-04` in parallel (both depend only on 01+02).
Caveat: both edit `ProjectsSection.tsx`. Land one, then apply the other's section wiring.

---

## Key Decisions (Already Made)

No CONTEXT.md discussion was captured, so these are locked by ROADMAP + REQUIREMENTS and
grounded in current docs. Deviate only with an explicit note during execution.

| Question | Answer |
|----------|--------|
| Where does project data live? | Hardcoded `src/lib/data/projects.ts` (no backend) |
| Remote or local images? | **Local** `public/projects/` + `next/image` (no `remotePatterns`, no SSRF surface) |
| Multi-filter logic? | **AND** (project must match every selected tag) |
| Detail view: modal or route? | **Overlay modal** (dedicated `/projects/[slug]` route is deferred) |
| Card → modal animation? | Framer Motion shared `layoutId` |
| Filter reorder animation? | Framer Motion `layout` + `AnimatePresence` |

---

## Per-Plan Checklists

### ✅ Plan 01 — Data Model
- [ ] `Project` interface in `src/types/index.ts`
- [ ] 6 projects (2 featured), diverse + consistently-spelled tech tags
- [ ] Local placeholder images in `public/projects/` with real dimensions
- [ ] `getAllTechnologies` / `getSortedProjects` / `filterByTech` (AND) helpers
- [ ] `next.config` images: avif+webp, no remote, no SVG
- [ ] `npx tsc --noEmit` clean

### ✅ Plan 02 — Grid & Cards
- [ ] `ProjectCard` (image, title, clamped desc, tech tags, neon hover, `layoutId`)
- [ ] `ProjectGrid` responsive 1/2/3-col, keyed by `project.id`
- [ ] `ProjectsSection` renders grid, `id="projects"` anchor
- [ ] `next/image` lazy + `sizes`, zero CLS
- [ ] Wired into `page.tsx`, Lighthouse ≥90

### ✅ Plan 03 — Filtering
- [ ] `useProjectFilters` hook (AND logic via `filterByTech`)
- [ ] `FilterBar` buttons per tech, `aria-pressed`, Clear All, mobile scroll
- [ ] Grid animates via `AnimatePresence` + `layout`
- [ ] Empty state when no matches
- [ ] AND verified: React+TypeScript → only projects with both

### ✅ Plan 04 — Detail Modal
- [ ] `useScrollLock` hook (body lock + restore)
- [ ] `ProjectModal` full details + shared `layoutId` expand
- [ ] Escape / close button / backdrop dismiss
- [ ] Focus trap + restore, `role="dialog"` + `aria-modal`
- [ ] External links `rel="noopener noreferrer"`
- [ ] Mobile full-screen, desktop centered

---

## Common Pitfalls & Prevention

| Pitfall | Prevention |
|---------|-----------|
| Inconsistent tech tag spelling breaks filtering | Lock exact spellings in Plan 01; filter derives buttons from data |
| Image layout shift (CLS) | Provide `width`/`height` or use `fill` + sized box; add `sizes` |
| Keying cards by index breaks reorder animation | Always key by `project.id` |
| Animating layout via `animate` props | Use `layout` prop; change layout via `style`/`className` |
| Two elements sharing a `layoutId` at once | Ensure modal fully unmounts as card returns |
| Reverse tabnabbing on external links | `rel="noopener noreferrer"` on every `target="_blank"` |
| Focus escapes modal / lost on close | Trap Tab inside; store + restore `activeElement` |
| Body scrolls behind open modal | `useScrollLock(activeProject !== null)` |

---

## Testing Checklist (Day 7)

- [ ] 320px: 1-col grid, full-screen modal, no horizontal scroll
- [ ] 768px: 2-col grid
- [ ] 1440px: 3-col grid
- [ ] Multi-select filter narrows correctly (AND); Clear All resets
- [ ] Filter + modal animations hold 60fps (DevTools Performance)
- [ ] Keyboard-only: tab to card → Enter opens modal → Tab trapped → Escape closes → focus restored
- [ ] GitHub / Live Demo links open in new tab
- [ ] Lighthouse ≥90, no console errors or TS warnings
