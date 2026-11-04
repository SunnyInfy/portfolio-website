# Phase 2: Interactive Widgets — Complete Plan

**Phase Goal:** Implement "wow factor" interactive components (floating terminal, generative canvas visualizer, pipeline DAG, performance stats dashboard)

**Target Completion:** 7 days (Nov 11 - Nov 18)

**Owner:** You

**Depends On:** Phase 1 complete (dark theme, navbar, hero, layout)

---

## Overview

Phase 2 breaks down into **4 parallel/sequential plans** across **2 execution waves**:

### Plan Breakdown

| Plan | Title | Wave | Duration | Depends On | Status |
|------|-------|------|----------|-----------|--------|
| **01** | Floating Terminal Widget | 1 | 2-3 hours | — | Ready |
| **02** | Generative Canvas Visualizer | 1 | 2-3 hours | — | Ready |
| **03** | Pipeline DAG Visualization | 1 | 2-3 hours | — | Ready |
| **04** | Performance Stats Dashboard | 2 | 2-3 hours | 01, 02, 03 | Ready |

### Execution Waves

**Wave 1 (Days 1-4, Parallel):**
- ✅ **Plan 01**: Terminal widget (commands, history, sessionStorage, animations)
- ✅ **Plan 02**: Canvas visualizer (Lorentz Attractor, interactive sliders, 60fps)
- ✅ **Plan 03**: Pipeline DAG (5-node graph, animated particle flow, latency metrics)
- *No blocking dependencies; run in parallel to maximize velocity*

**Wave 2 (Days 5-7, Sequential):**
- ✅ **Plan 04**: Performance stats dashboard (bento grid, animated counters, color-coded status)
- *Can run in parallel to Wave 1 plans once Wave 1 plans reach Integration tasks*

---

## Phase 2 Success Criteria

### Functional Requirements
- ✅ Terminal widget functional: accepts commands, displays output
- ✅ Canvas visualizer renders smoothly at 60fps
- ✅ Pipeline DAG animates data flow with latency labels
- ✅ Stats cards display with animated counters
- ✅ All widgets responsive on mobile
- ✅ No TypeScript errors or console warnings

### Performance Targets
- ✅ Lighthouse ≥90 (performance impact analyzed)
- ✅ Animation frame rate 60 FPS (desktop), 30+ FPS (mobile)
- ✅ Canvas rendering doesn't block main thread
- ✅ Metric updates (5s) don't cause jank

### Responsive Design
- ✅ Mobile (320px): all widgets functional, no horizontal scroll
- ✅ Tablet (768px): responsive layout, smooth interactions
- ✅ Desktop (1440px): full widget visibility and animations

### Browser Compatibility
- ✅ Chrome/Chromium (primary target)
- ✅ Firefox (secondary, verify canvas rendering)
- ✅ Safari (iOS, verify Framer Motion performance)

---

## Detailed Plan Summaries

### Plan 01: Floating Terminal Widget
**File:** `.planning/phases/02-interactive-widgets/02-01-PLAN.md`

**Key Deliverables:**
1. Command handler system (7 commands: help, about, skills, projects, contact, clear, sudo)
2. Terminal state hook with keyboard navigation (Arrow Up/Down for history)
3. Framer Motion animated terminal component (floating desktop, full-screen mobile)
4. sessionStorage persistence (command history, last 50 commands)
5. Integration into home page

**Acceptance Criteria:**
- [ ] All 7 commands execute correctly (case-insensitive)
- [ ] Terminal persists history across page refreshes (session-scoped)
- [ ] Keyboard navigation works (Enter to submit, ArrowUp/Down for history)
- [ ] Desktop: floating bottom-right, draggable, 400×300px
- [ ] Mobile: full-screen modal, minimize/restore
- [ ] Animations smooth, 60fps, no jank
- [ ] Lighthouse Performance ≥90 (no regression)
- [ ] Zero console errors

**Est. Time:** 2-3 hours

---

### Plan 02: Generative Canvas Visualizer
**File:** `.planning/phases/02-interactive-widgets/02-02-PLAN.md`

**Key Deliverables:**
1. Lorentz Attractor algorithm (classic butterfly shape)
2. Canvas animation hook with requestAnimationFrame + ResizeObserver
3. Performance monitoring (FPS tracking, warning if <50fps)
4. Interactive sliders (Speed, Density, Color Intensity, Trailing)
5. Responsive canvas sizing + device pixel ratio scaling
6. Graceful mobile degradation (simplified version)

**Acceptance Criteria:**
- [ ] Canvas renders Lorentz Attractor at 60fps (desktop)
- [ ] Neon colors visible (cyan/magenta/lime trails)
- [ ] All 4 sliders update visualization in real-time
- [ ] Canvas resizes smoothly on window resize
- [ ] Mobile: 30+ fps, auto-density reduction on low performance
- [ ] Performance monitor tracks FPS, warns if <50fps
- [ ] Lighthouse Performance ≥90 (no regression >5 points)
- [ ] Zero console errors

**Est. Time:** 2-3 hours

---

### Plan 03: Pipeline DAG Visualization
**File:** `.planning/phases/02-interactive-widgets/02-03-PLAN.md`

**Key Deliverables:**
1. Pipeline graph structure (5 nodes, 4 edges)
2. Animation orchestration hook (1400ms total animation)
3. Node component with activation glow animations
4. SVG edges with animated particle flow
5. "Run Pipeline" button with animation control
6. Responsive layout (horizontal desktop, vertical mobile)

**Acceptance Criteria:**
- [ ] 5 nodes render (Query, Embedding, RAG, LLM, Response)
- [ ] 4 edges connect nodes, animated particle flow
- [ ] "Run Pipeline" button triggers animation (~1400ms total)
- [ ] Particles flow through all edges sequentially
- [ ] Latency badges visible on nodes
- [ ] Desktop: horizontal flow (left-to-right)
- [ ] Mobile: vertical flow (top-to-bottom)
- [ ] Animation smooth, 60fps, no jank
- [ ] Lighthouse Performance ≥90 (no regression)
- [ ] Zero console errors

**Est. Time:** 2-3 hours

---

### Plan 04: Performance Stats Dashboard
**File:** `.planning/phases/02-interactive-widgets/02-04-PLAN.md`

**Key Deliverables:**
1. Metric definitions (6 metrics: Lighthouse, TTI, FCP, Memory, Uptime, CLS)
2. Performance metrics hook (real/simulated data, 5-second updates)
3. Stat card component with animated counters
4. Bento grid layout (varied card sizes, responsive)
5. Color-coded status (green=good, yellow=fair, red=poor)
6. Integration into home page

**Acceptance Criteria:**
- [ ] 6 metric cards render in bento grid
- [ ] Desktop: varied card sizes (2×1, 1×1)
- [ ] Mobile: single column, responsive
- [ ] Counters animate on first load (0 → target value)
- [ ] Metrics update every 5 seconds smoothly
- [ ] Status colors applied correctly
- [ ] Lighthouse Performance ≥90 (no regression)
- [ ] Zero console errors

**Est. Time:** 2-3 hours

---

## Component Architecture

```
src/components/
├── widgets/
│   ├── Terminal.tsx                      # Main terminal component
│   ├── terminal/
│   │   ├── CommandHandler.ts             # Command execution
│   │   └── terminalData.ts               # Command definitions
│   ├── CanvasVisualizer.tsx              # Main canvas component
│   ├── canvas/
│   │   ├── LorentzAttractor.ts           # Algorithm
│   │   └── PerlinNoise.ts                # Alternative algorithm (optional)
│   ├── PipelineDAG.tsx                   # Main DAG component
│   ├── pipeline/
│   │   ├── PipelineNode.tsx              # Node component
│   │   └── pipelineData.ts               # Graph structure
│   ├── PerformanceStats.tsx              # Main stats component
│   └── stats/
│       ├── StatCard.tsx                  # Individual metric card
│       └── statsData.ts                  # Metric definitions

src/lib/
├── hooks/
│   ├── useTerminal.ts                    # Terminal state management
│   ├── useCanvasAnimation.ts             # Canvas RAF loop
│   ├── usePipelineAnimation.ts           # Pipeline animation orchestration
│   └── usePerformanceMetrics.ts          # Metrics fetching/updating
├── utils/
│   ├── performanceMonitor.ts             # FPS tracking
│   └── metricsSimulator.ts               # Simulated metrics generation

src/types/
├── terminal.ts                           # Terminal types
├── pipeline.ts                           # Pipeline types

src/app/
└── page.tsx                              # Home page (integrates all widgets)
```

---

## Technical Approach

### Canvas Library Choice
- **Decision:** Native HTML5 Canvas API (no Three.js or Babylon.js)
- **Rationale:** Keep bundle small, Lorentz Attractor algorithm simple, good GPU acceleration
- **Implementation:** Use 2D context, requestAnimationFrame, device pixel ratio scaling

### State Management
- **Terminal:** React hooks (useState, useRef) + sessionStorage persistence
- **Canvas:** useRef for animation frame ID, custom hook for lifecycle
- **Pipeline:** useRef for animation timeline, requestAnimationFrame
- **Metrics:** useState for metrics/status, useEffect for 5-second interval

### Animation Strategy
- **Framer Motion:** Used for element-level animations (scale, glow, fade)
- **requestAnimationFrame:** Used for continuous rendering (canvas, particle flow)
- **CSS transitions:** Used for smooth color/property changes
- **No infinite animations:** All animations have defined duration/endpoints

### Performance Optimization
- **Canvas:** Device pixel ratio scaling, ResizeObserver for responsive sizing
- **Particles:** Pre-allocated arrays, no GC pauses during animation
- **Metrics:** Debounced updates, lazy-load real API calls
- **Mobile:** Auto-density reduction on low FPS, simplified layouts
- **Lighthouse:** Target ≥90, monitor bundle impact of each widget

### Mobile Degradation
- **Terminal:** Full-screen modal instead of floating (non-draggable)
- **Canvas:** Simplified version (lower density, may auto-disable on very low-end)
- **Pipeline:** Vertical layout instead of horizontal, collapsible on mobile
- **Stats:** Single column instead of bento grid
- **FPS Target:** Desktop 60fps, mobile 30+ fps (acceptable for animated graphics)

---

## Success Criteria Checklist

### Functional Verification
- [ ] Terminal: All 7 commands execute, history persists
- [ ] Canvas: Lorentz Attractor renders continuously, sliders work
- [ ] Pipeline: 5 nodes animate sequentially, "Run Pipeline" button works
- [ ] Stats: 6 cards display, counters animate, metrics update every 5s

### Performance Verification
- [ ] Lighthouse Performance ≥90 (no phase regression >10 points from Phase 1)
- [ ] Desktop: Canvas 60fps, all animations smooth
- [ ] Mobile: 30+ fps minimum, no excessive CPU/battery drain
- [ ] Canvas rendering: <16.67ms per frame (60fps)
- [ ] Metric refresh: <100ms CPU time (5s interval)

### Responsive Verification
- [ ] Mobile (320px): all widgets render, no horizontal scroll
- [ ] Tablet (768px): layouts adapt smoothly
- [ ] Desktop (1440px): full widget visibility
- [ ] Resize: no layout thrashing, smooth reflow

### Browser Compatibility
- [ ] Chrome: Full functionality, 60fps animations
- [ ] Firefox: Canvas rendering, Framer Motion smooth
- [ ] Safari: Mobile performance acceptable, animations smooth

### Accessibility
- [ ] Keyboard navigation works (Terminal, Pipeline nodes)
- [ ] Screen reader friendly (aria-labels, semantic structure)
- [ ] Color not sole indicator (alt text/labels for status)
- [ ] respects `prefers-reduced-motion` (optional, nice-to-have)

### No Regressions
- [ ] Other page elements unaffected (navbar, hero, etc)
- [ ] No console errors or warnings
- [ ] No broken links or missing assets
- [ ] Build succeeds without warnings

---

## Risk Register

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|-----------|
| Canvas performance overhead tanks Lighthouse | High | Medium | Profile early, performance monitor, mobile degradation |
| Mobile animation janky on low-end devices | Medium | High | Test on real devices, FPS monitoring, density auto-reduction |
| Bundle size inflation (4 new components + Framer Motion) | Medium | Low | Tree-shake unused Lucide icons, lazy-load canvas libs |
| Vercel cold-start latency affected | Low | Low | Use ISR, prerender key routes |
| Simultaneous widget animations cause frame drops | Medium | Medium | Stagger animations (not overlapping), offload to canvas RAF |
| Metric API (Web Vitals) unavailable → fallback needed | Low | Medium | Graceful fallback to simulated metrics |

---

## Next Phase Handoff

### What Phase 3 Depends On
- Phase 2 delivers 4 fully functional, responsive widgets
- Theme system established and stable
- Animation patterns defined (Framer Motion, canvas RAF)
- Performance optimized (Lighthouse ≥90)
- No breaking changes to layout or styling

### Phase 3 Scope
- **Project Showcase Grid** — 3-column responsive grid of project cards
- **Tech Stack Filtering** — Filter projects by technology tags
- **Project Detail Modal** — Click card to see full project details
- **Integration:** Widgets remain visible on page, projects section below

### Handoff Artifacts
- [ ] All Phase 2 PLAN files completed
- [ ] All Phase 2 SUMMARY files with verification results
- [ ] Component library patterns established (file structure, naming)
- [ ] Lighthouse benchmark established (baseline for Phase 3)
- [ ] Git commits atomic and well-documented
- [ ] Zero known bugs or console warnings

---

## Execution Timeline

**Wave 1 (Days 1-4):**
- Day 1 morning: Plan 01 + Plan 02 + Plan 03 start (parallel)
- Day 1 evening: Plans 01, 02, 03 reach Component Creation
- Day 2: Plans 01, 02, 03 Integration tasks
- Day 3: Plans 01, 02, 03 verification and bug fixes
- Day 4: Plans 01, 02, 03 complete, ready for deployment

**Wave 2 (Days 5-7):**
- Day 5: Plan 04 start (Metrics definitions, hook creation)
- Day 6: Plan 04 component building + integration
- Day 7: Plan 04 verification, final testing, deployment

**Buffer:** Days 7-8 for testing, Lighthouse optimization, final QA

---

## Commit Strategy

**Atomic commits per plan completion:**
```
feat(02-01): implement floating terminal widget
- CommandHandler system with 7 commands
- Terminal state hook with sessionStorage persistence
- Framer Motion animated component
- Mobile responsive layout
- Tests: all commands execute correctly

feat(02-02): implement generative canvas visualizer
- Lorentz Attractor algorithm
- Canvas animation hook with performance monitoring
- Interactive sliders (Speed, Density, Color Intensity, Trailing)
- Mobile graceful degradation
- Tests: 60fps on desktop, smooth interactions

feat(02-03): implement pipeline DAG visualization
- 5-node pipeline graph with 4 edges
- Animation orchestration (~1.4s total)
- Animated particle flow between nodes
- Responsive layout (horizontal desktop, vertical mobile)
- Tests: animation completes, nodes activate sequentially

feat(02-04): implement performance stats dashboard
- 6 metric cards in bento grid layout
- Animated counters (0 → target value)
- Color-coded status (good/fair/poor)
- 5-second metric refresh
- Tests: grid responsive, metrics update smoothly
```

---

## Quality Gates

**Before Plan Completion:**
- [ ] TypeScript compilation: `npx tsc --noEmit` passes
- [ ] Build succeeds: `npm run build` completes
- [ ] No console errors: DevTools console clean
- [ ] All acceptance criteria met (from individual PLAN files)

**Before Phase Completion:**
- [ ] Lighthouse Performance ≥90 (no regression from Phase 1)
- [ ] All widgets responsive (320px to 1440px)
- [ ] 60fps animations (desktop), 30+ fps (mobile)
- [ ] Zero broken links or missing assets
- [ ] Git history clean (atomic commits)
- [ ] Deployment successful (Vercel preview URL)

---

## Questions & Assumptions

**Assumptions Made:**
1. Phase 1 is complete and stable (dark theme, navbar, hero, layout)
2. Framer Motion v10+ installed and working
3. Lucide React installed with 300+ icons available
4. Next.js 14 App Router functioning correctly
5. Tailwind CSS v4 dark theme established
6. Performance target: Lighthouse ≥90 (no regression from Phase 1)
7. Mobile: graceful degradation acceptable (not feature-for-feature with desktop)

**Open Decisions (To Be Decided During Execution):**
1. Canvas degradation strategy on very low-end mobile (disable canvas entirely? or simplify?)
2. Real metrics integration (Web Vitals API or formspree metrics? or simulated only?)
3. Pipeline node click behavior (expand details? show latency breakdown? or just visual feedback?)
4. Terminal autocomplete (Tab key support? or low priority?)

---

## References

- `.planning/ROADMAP.md` — Phase breakdown and timeline
- `.planning/PROJECT.md` — Project vision and tech stack
- `.planning/REQUIREMENTS.md` — User stories and acceptance criteria
- `.planning/phases/01-foundation/PHASE-1-PLAN.md` — Phase 1 baseline
- Individual plan files:
  - `02-01-PLAN.md` — Terminal widget
  - `02-02-PLAN.md` — Canvas visualizer
  - `02-03-PLAN.md` — Pipeline DAG
  - `02-04-PLAN.md` — Performance stats

---

## Phase 2 Master Summary

**What We're Building:**
A portfolio portfolio website with **4 interactive "wow factor" widgets** that showcase technical depth and engineering craftsmanship. Each widget solves a different problem and uses different technologies (command processing, canvas rendering, SVG animation, performance monitoring).

**Why It Matters:**
These interactive components transform a static portfolio into an *experience*. Visitors see the developer's capabilities in real-time through interactive play, not just descriptions.

**Success Looks Like:**
All 4 widgets functioning smoothly, animations 60fps on desktop, responsive mobile experience, Lighthouse scores maintained, zero performance regressions, delighted visitors saying "wow, this is impressive tech."

**Timeline:**
7 days (Nov 11-18), organized as 4 parallel/sequential plans across 2 waves, with clear dependencies and atomic git commits.

**Next Steps:**
1. Run `/gsd-execute-phase 2` to start Wave 1 (all 4 plans can start simultaneously)
2. Execute plans in parallel, targeting day 4 completion for Wave 1
3. Execute Plan 04 (Wave 2) by day 7
4. Final testing and Lighthouse optimization by day 8
5. Ready for Phase 3 (Project Showcase) on Nov 18

---

**Prepared by:** GSD Planner  
**Date:** 2026-11-05  
**Phase:** 2 (Interactive Widgets)  
**Status:** ✅ Ready for Execution
