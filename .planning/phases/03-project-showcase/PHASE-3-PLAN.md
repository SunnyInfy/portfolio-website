# Phase 3: Project Showcase — Complete Plan

**Phase Goal:** Showcase the developer's project portfolio with a responsive grid, tech-stack filtering, and a detailed project view

**Target Completion:** 7 days (Nov 18 - Nov 25)

**Owner:** You

**Depends On:** Phase 1 complete (dark theme, navbar, hero, layout, color tokens)

---

## Overview

Phase 3 breaks down into **4 plans** across **3 execution waves**. The data model is
foundational and must land first; the grid builds on the data; filtering and the detail
modal both build on the grid and can run in parallel.

### Plan Breakdown

| Plan | Title | Wave | Duration | Depends On | Status |
|------|-------|------|----------|-----------|--------|
| **01** | Projects Data Model & Types | 1 | 2-3 hours | — | Ready |
| **02** | Project Grid & Cards | 2 | 2-3 hours | 01 | Ready |
| **03** | Tech Stack Filtering | 3 | 2-3 hours | 01, 02 | Ready |
| **04** | Project Detail Modal | 3 | 2-3 hours | 01, 02 | Ready |

### Execution Waves

**Wave 1 (Day 1) — Foundation:**
- ✅ **Plan 01**: `Project` type + `projects.ts` sample data + `next.config` image config
- *Everything downstream imports from here; must land first*

**Wave 2 (Days 2-3) — Grid:**
- ✅ **Plan 02**: ProjectGrid + ProjectCard (3/2/1-col responsive, hover, lazy `next/image`)
- *Depends on Plan 01 data + types*

**Wave 3 (Days 4-6) — Interaction (Parallel):**
- ✅ **Plan 03**: FilterBar + tech-stack filtering (AND logic, Framer `layout` reorder)
- ✅ **Plan 04**: ProjectModal (shared-element `layoutId` expand, focus trap, ARIA)
- *Both depend on Plan 02's grid/card; no dependency on each other — run in parallel*

**Day 7 — Integration & polish:** wire filter + modal together on the page, mobile QA,
Lighthouse pass.

---

## Key Implementation Decisions (from research)

Because no CONTEXT.md discussion was captured, the following defaults are locked by the
ROADMAP + REQUIREMENTS and grounded in current Next.js 14 / Framer Motion docs. Change
them during execution only with an explicit deviation note.

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Data source | Hardcoded `src/lib/data/projects.ts` | ROADMAP-locked; no backend (PROJECT.md out-of-scope) |
| Sample data | 6 placeholder projects, diverse stacks | US-3.1 requires 4-6; featured + regular mix |
| Images | Local files in `public/projects/` + `next/image` | Avoids remote `remotePatterns`/SSRF surface; simplest optimization path |
| Filter logic | Multi-select **AND** | ROADMAP 3.3 + US-3.2 explicitly lock AND |
| Detail view | **Overlay modal** (not a route) | ROADMAP 3.4; single-page portfolio; avoids route scope creep |
| Card→modal motion | Framer Motion shared `layoutId` | Seamless expand, interruptible, transform-based (60fps) |
| Filter reorder motion | Framer Motion `layout` + `AnimatePresence` | Automatic, performant, parent-relative |

**Note:** A dedicated `/projects/[slug]` route (shareable URLs, SEO) was considered and
**deferred** — see Deferred Ideas. Phase 3 ships the modal only.

---

## Phase 3 Success Criteria

### Functional Requirements
- ✅ Grid displays 6 projects (3-col desktop / 2-col tablet / 1-col mobile)
- ✅ Each card shows image, title, 2-3 line description, tech tags
- ✅ Tech-stack filtering works with multi-select AND logic
- ✅ "Clear All" resets filters; active filters highlighted
- ✅ Cards animate smoothly when filtered/reordered
- ✅ Clicking a card opens the detail modal with full project info
- ✅ Modal closes via Escape, close button, and backdrop click
- ✅ GitHub + Live Demo links open in a new tab
- ✅ No TypeScript errors or console warnings

### Performance Targets
- ✅ Lighthouse ≥90 (no regression from Phase 1/2 baseline)
- ✅ Images lazy-load with responsive `sizes` + blur/skeleton placeholder
- ✅ Filter + modal animations hold 60 FPS (desktop), 30+ FPS (mobile)
- ✅ No cumulative layout shift from image loading (width/height or fill)

### Accessibility
- ✅ Modal: focus trap, focus restored to trigger on close, `role="dialog"` + `aria-modal`
- ✅ Filter buttons: `aria-pressed` reflects active state
- ✅ Body scroll locked while modal is open
- ✅ All interactive elements keyboard-reachable; images have meaningful `alt`

### Responsive Design
- ✅ Mobile (320px): 1-col grid, full-screen modal, no horizontal scroll
- ✅ Tablet (768px): 2-col grid
- ✅ Desktop (1440px): 3-col grid

---

## Detailed Plan Summaries

### Plan 01: Projects Data Model & Types
**File:** `.planning/phases/03-project-showcase/03-01-PLAN.md`
**Requirement:** US-3.1 (data foundation)

**Key Deliverables:**
1. `Project` TypeScript interface in `src/types/index.ts` (or `src/lib/types`)
2. `src/lib/data/projects.ts` with 6 sample projects (featured + regular, diverse stacks)
3. Local placeholder images in `public/projects/`
4. `next.config` image settings (formats, device sizes) for local optimization
5. Helper selectors (`getAllTech`, `getFeaturedProjects`) for downstream plans

---

### Plan 02: Project Grid & Cards
**File:** `.planning/phases/03-project-showcase/03-02-PLAN.md`
**Requirement:** US-3.1 (grid + cards)

**Key Deliverables:**
1. `ProjectCard` component (image, title, description, tech tags, hover effects)
2. `ProjectGrid` component (CSS grid, 3/2/1-col responsive)
3. `next/image` integration (lazy, `sizes`, blur/skeleton placeholder, `fill` + cover)
4. Neon-accent tech tag styling reusing Phase 1 color tokens
5. Integration into `src/app/page.tsx` Projects section

---

### Plan 03: Tech Stack Filtering
**File:** `.planning/phases/03-project-showcase/03-03-PLAN.md`
**Requirement:** US-3.2

**Key Deliverables:**
1. `useProjectFilters` hook (multi-select AND logic, derived filtered list)
2. `FilterBar` component (one button per tech, `aria-pressed`, "Clear All")
3. Framer Motion `layout` + `AnimatePresence` reorder/filter animation
4. Empty-state when no projects match active filters
5. Mobile horizontal-scroll filter row

---

### Plan 04: Project Detail Modal
**File:** `.planning/phases/03-project-showcase/03-04-PLAN.md`
**Requirement:** US-3.3

**Key Deliverables:**
1. `ProjectModal` component (full details, screenshots, links, tech grid)
2. Shared-element expand via Framer Motion `layoutId` (card → modal)
3. Accessibility: focus trap, focus restore, `role="dialog"`/`aria-modal`, Escape
4. Body scroll lock while open; backdrop click + close button
5. Mobile full-screen presentation

---

## Component Architecture

```
src/
├── types/
│   └── index.ts                      # Project interface (Plan 01)
├── lib/
│   ├── data/
│   │   └── projects.ts               # 6 sample projects + selectors (Plan 01)
│   └── hooks/
│       └── useProjectFilters.ts      # AND-logic filter state (Plan 03)
├── components/
│   └── sections/
│       └── projects/
│           ├── ProjectsSection.tsx   # Orchestrates grid + filter + modal
│           ├── ProjectGrid.tsx       # Responsive grid (Plan 02)
│           ├── ProjectCard.tsx       # Card w/ hover + layoutId (Plan 02/04)
│           ├── FilterBar.tsx         # Tech filter buttons (Plan 03)
│           └── ProjectModal.tsx      # Detail modal (Plan 04)
└── app/
    └── page.tsx                      # Renders <ProjectsSection />
public/
└── projects/                         # Local project images (Plan 01)
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Image load times / CLS | Medium | Medium | `next/image` with width/height or `fill`, blur placeholder, WebP/AVIF formats |
| Filter animation lag with many cards | Low | Medium | Framer `layout` uses transforms; memoize `ProjectCard`; `LayoutGroup` to sync |
| Modal scroll bleed to body | Medium | Low | Lock `body` overflow while modal open; restore on close |
| Shared `layoutId` distortion | Low | Low | Set `borderRadius` via `style`; add `layout` to children; `layout="position"` on image |
| Focus trap gaps (a11y) | Medium | High | Trap Tab within modal, restore focus to trigger, test with keyboard only |
| SVG/remote image SSRF | Low | Medium | Use local images only; avoid `dangerouslyAllowSVG`; no remote `remotePatterns` in v1 |

---

## Commit Strategy

One atomic commit per task; one summary commit per plan. Suggested messages:

```
feat(03-01): add Project type and sample projects data
feat(03-02): add responsive project grid and cards
feat(03-03): add tech-stack filtering with AND logic
feat(03-04): add accessible project detail modal
```

---

## Deferred Ideas (not in Phase 3)

- **Dedicated `/projects/[slug]` route** — shareable URLs + per-project SEO/OG. Belongs in
  a later SEO phase (Phase 4 touches metadata) or a backlog item.
- **CMS/MDX-driven projects** — replace hardcoded `projects.ts`. Out of scope (no backend).
- **Project search box** — new capability beyond tech filtering; backlog.
- **Image lightbox / screenshot carousel** — enhancement for the modal; backlog.

---

## Next Phase Handoff

On completion, Phase 3 delivers a fully interactive Projects section integrated into the
home page. Phase 4 (Contact & Integration) can then add the contact form, footer social
links, and SEO/OG metadata that references the showcased projects.

**After execution:** generate `03-0N-SUMMARY.md` per plan, then run verification and
proceed to `/gsd-plan-phase 4`.
