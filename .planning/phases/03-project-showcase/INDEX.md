# Phase 3: Project Showcase — Document Index

**Phase:** 03-project-showcase  
**Duration:** 7 days (Nov 18 - Nov 25)  
**Status:** 📋 Ready for Execution  

---

## Master Plan

- **[PHASE-3-PLAN.md](./PHASE-3-PLAN.md)** — Complete phase overview, 4-plan breakdown, wave structure, key decisions, risk register, success criteria

## Individual Plans (Execution Files)

These are the detailed, task-by-task implementation plans that agents execute.

| Plan | Component | Duration | Wave | Depends On | Status |
|------|-----------|----------|------|-----------|--------|
| **[03-01-PLAN.md](./03-01-PLAN.md)** | Projects Data Model & Types | 2-3h | 1 | — | 📋 Ready |
| **[03-02-PLAN.md](./03-02-PLAN.md)** | Project Grid & Cards | 2-3h | 2 | 01 | 📋 Ready |
| **[03-03-PLAN.md](./03-03-PLAN.md)** | Tech Stack Filtering | 2-3h | 3 | 01, 02 | 📋 Ready |
| **[03-04-PLAN.md](./03-04-PLAN.md)** | Project Detail Modal | 2-3h | 3 | 01, 02 | 📋 Ready |

## Execution Summaries (Generated After Completion)

Created by the executor when each plan completes — what was actually built, verification
results, deviations, and readiness for the next plan/phase.

- **03-01-SUMMARY.md** — Data model completion (generated after plan 01 execution)
- **03-02-SUMMARY.md** — Grid & cards completion (generated after plan 02 execution)
- **03-03-SUMMARY.md** — Filtering completion (generated after plan 03 execution)
- **03-04-SUMMARY.md** — Detail modal completion (generated after plan 04 execution)

## Quick Reference

### Component Files Structure

```
src/
├── types/
│   └── index.ts                      # Project interface (Plan 01)
├── lib/
│   ├── data/
│   │   └── projects.ts               # 6 sample projects + selectors (Plan 01)
│   └── hooks/
│       ├── useProjectFilters.ts      # AND-logic filter state (Plan 03)
│       └── useScrollLock.ts          # Body scroll lock (Plan 04)
├── components/
│   └── sections/
│       └── projects/
│           ├── ProjectsSection.tsx   # Orchestrates grid + filter + modal
│           ├── ProjectGrid.tsx       # Responsive animated grid (Plan 02/03)
│           ├── ProjectCard.tsx       # Card w/ hover + layoutId (Plan 02)
│           ├── FilterBar.tsx         # Tech filter buttons (Plan 03)
│           └── ProjectModal.tsx      # Accessible detail modal (Plan 04)
└── app/
    └── page.tsx                      # Renders <ProjectsSection />
public/
└── projects/                         # Local project images (Plan 01)
```

### Data Flow

```
projects.ts (data + selectors)
   └─ getSortedProjects() ─────────► ProjectsSection
   └─ getAllTechnologies() ────────► FilterBar buttons
   └─ filterByTech(selected) ──────► useProjectFilters → visible → ProjectGrid → ProjectCard
                                                                         │ onOpen
                                                                         ▼
                                                   activeProject → ProjectModal (layoutId shared)
```

### Key Integration Point

- **src/app/page.tsx** — Imports and renders `<ProjectsSection />` (section `id="projects"`)

### Requirement Traceability

| Requirement | Plan | What delivers it |
|-------------|------|------------------|
| US-3.1 Grid with tech display | 01, 02 | Data model + responsive grid + cards |
| US-3.2 Filtering by technology | 03 | AND-logic filter + animated reorder |
| US-3.3 Detailed modal | 04 | Accessible shared-element modal |

### Performance Targets

- **Lighthouse:** ≥90 (no regression from Phase 1/2)
- **Animations:** 60 FPS desktop / 30+ FPS mobile
- **Images:** lazy, responsive `sizes`, zero CLS
- **Responsive:** 320px–1440px, no horizontal scroll

### Success Criteria

| Criterion | Plan | Verification |
|-----------|------|--------------|
| 6 projects render in responsive grid | 02 | 3/2/1-col at desktop/tablet/mobile |
| Tech filtering (AND logic) | 03 | React+TS shows only projects with both |
| Smooth filter animation | 03 | 60fps transform-based reorder, no jank |
| Card opens detail modal | 04 | Shared `layoutId` expand, full details |
| Modal accessible | 04 | Focus trap + restore, `aria-modal`, Escape |
| Images optimized | 02 | `next/image` lazy, no layout shift |

## Execution Order

### Wave 1 — Day 1
1. Execute `03-01-PLAN.md` (Data Model) — **must land first**; everything imports from it.

### Wave 2 — Days 2-3
2. Execute `03-02-PLAN.md` (Grid & Cards) — depends on Plan 01.

### Wave 3 (Parallel) — Days 4-6
3. Execute `03-03-PLAN.md` (Filtering) — depends on 01, 02
4. Execute `03-04-PLAN.md` (Detail Modal) — depends on 01, 02

Plans 03 and 04 both touch `ProjectsSection.tsx` but own separate state (filter vs modal).
If running truly in parallel, land one, then rebase the other's `ProjectsSection` edit.

### Day 7 — Integration & QA
Wire filter + modal together, mobile QA (320px), Lighthouse pass, then generate SUMMARYs.

## Command Reference

```bash
# Execute all Phase 3 plans in sequence
npm run gsd -- execute-phase 03

# Execute a specific plan
npm run gsd -- execute-plan 03-01

# Check phase status
npm run gsd -- progress phase 03
```
