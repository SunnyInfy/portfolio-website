# Phase 2: Quick Start Guide

**Phase:** Interactive Widgets (Nov 11-18, 7 days)  
**Status:** Ready for Execution  

---

## TL;DR

You're building 4 interactive widgets:

1. **Terminal Widget** (Plan 01) — CLI with commands, history, draggable window
2. **Canvas Visualizer** (Plan 02) — Lorentz Attractor, interactive sliders, 60fps
3. **Pipeline DAG** (Plan 03) — 5-node workflow animation, click to run
4. **Performance Stats** (Plan 04) — Bento grid with 6 animated metrics

**Start here:** Run `/gsd-execute-phase 2` to begin Wave 1 (all three first plans in parallel).

---

## 5-Minute Overview

### What Each Widget Does

| Widget | Purpose | Technical Challenge |
|--------|---------|---------------------|
| **Terminal** | Interactive CLI showcase your dev personality | Command parsing, state persistence, keyboard UX |
| **Canvas** | Mathematical visualization (Lorentz Attractor) | 60fps rendering, performance optimization, mobile degradation |
| **Pipeline** | Show AI/automation workflow understanding | SVG animation, particle flow, responsive layout |
| **Stats** | Display performance-conscious metrics | Bento grid layout, animated counters, real/simulated data |

### Success Looks Like

- All 4 widgets rendering on home page
- Smooth 60fps animations on desktop
- Responsive mobile layouts (no horizontal scroll)
- Terminal responds to commands instantly
- Canvas sliders update visualization in real-time
- Pipeline animates on button click (~1.4s)
- Stats counters animate and update every 5s
- Lighthouse score ≥90 (no regression from Phase 1)
- Zero console errors

### Estimated Effort

- **Wave 1** (Plans 01-03): 2-4 days (running in parallel)
- **Wave 2** (Plan 04): 1-2 days
- **Testing/Polish:** 1-2 days
- **Total:** 7 days (buffer included)

---

## Execution Paths

### Path A: Parallel Execution (Recommended)

**Wave 1 (Days 1-4)** — Start all 3 plans simultaneously:
```
$ npm run gsd -- execute-phase 02  # Starts Plan 01, 02, 03 in parallel
```

Each plan runs independently, no blocking dependencies. Integrate results into `src/app/page.tsx` as they complete.

**Wave 2 (Days 5-7)** — After Wave 1 integrations complete:
```
$ npm run gsd -- execute-plan 02-04  # Performance Stats
```

### Path B: Sequential Execution (Slower)

If parallelization unavailable:
```
$ npm run gsd -- execute-plan 02-01  # Day 1
$ npm run gsd -- execute-plan 02-02  # Day 2
$ npm run gsd -- execute-plan 02-03  # Day 3
$ npm run gsd -- execute-plan 02-04  # Day 4
```

Total: ~8-10 days (vs. 7 days parallel)

---

## Key Decision Points

Before starting, confirm:

1. **Canvas Algorithm:** Lorentz Attractor (decided) vs. Perlin Noise?
   - *Answer:* Lorentz (classic butterfly shape, simpler implementation)

2. **DAG Library:** React Flow vs. Custom SVG?
   - *Answer:* Custom SVG + Framer Motion (smaller bundle, more control)

3. **Real Metrics:** Integrate Web Vitals API or simulated only?
   - *Answer:* Try real first, graceful fallback to simulated

4. **Mobile Canvas:** Disable entirely on low-end or simplified version?
   - *Answer:* Simplified with auto-density reduction + FPS monitoring

---

## Plan Checklists

### ✅ Before Starting (Phase Readiness)

- [ ] Phase 1 complete and stable (navbar, hero, dark theme working)
- [ ] Lighthouse baseline established (≥90 from Phase 1)
- [ ] Framer Motion installed and working
- [ ] Lucide React icons available
- [ ] Next.js 14 App Router configured
- [ ] All dependencies installed (`npm install`)
- [ ] Git repo clean (no uncommitted changes)

### ✅ Plan 01: Terminal Widget (2-3 hours)

- [ ] Task 1: Command handler system created (7 commands, help/about/skills/projects/contact/clear/sudo)
- [ ] Task 2: Terminal state hook with sessionStorage persistence
- [ ] Task 3: Framer Motion component (floating desktop, full-screen mobile)
- [ ] Task 4: Integrated into src/app/page.tsx, all commands functional
- [ ] Verification: All commands execute, history persists, keyboard nav works
- [ ] **Acceptance:** Terminal renders, no console errors, Lighthouse maintained

### ✅ Plan 02: Canvas Visualizer (2-3 hours)

- [ ] Task 1: Lorentz Attractor algorithm + Performance monitor
- [ ] Task 2: Canvas animation hook (RAF, ResizeObserver, device pixel ratio)
- [ ] Task 3: Component with 4 interactive sliders
- [ ] Task 4: Integrated into src/app/page.tsx, 60fps verified
- [ ] Verification: Canvas renders, sliders work, 60fps on desktop, 30+ fps mobile
- [ ] **Acceptance:** Canvas smooth, no performance regression, Lighthouse ≥90

### ✅ Plan 03: Pipeline DAG (2-3 hours)

- [ ] Task 1: Graph structure (5 nodes, 4 edges) + types
- [ ] Task 2: Animation orchestration (~1.4s total)
- [ ] Task 3: Node component with activation glow
- [ ] Task 4-5: Edges + particle flow, button integration, mobile responsive
- [ ] Verification: Animation completes, particles flow, nodes activate sequentially
- [ ] **Acceptance:** DAG animates smoothly, all nodes glow, responsive layout

### ✅ Plan 04: Performance Stats (2-3 hours)

- [ ] Task 1: Metric definitions (6 metrics, thresholds, color mapping)
- [ ] Task 2: Metrics hook + simulated data generator
- [ ] Task 3: StatCard component with animated counters
- [ ] Task 4-5: Bento grid layout, integration, verification
- [ ] Verification: All 6 cards render, counters animate, metrics update every 5s
- [ ] **Acceptance:** Bento responsive, stats update smoothly, Lighthouse ≥90

---

## Performance Guardrails

| Metric | Target | Monitor | Action if Missed |
|--------|--------|---------|-----------------|
| Lighthouse Performance | ≥90 | After each plan | Profile, optimize, mobile degradation |
| Desktop Canvas FPS | 60 | DevTools Performance | Check for forced reflows, reduce density |
| Mobile Canvas FPS | 30+ | DevTools throttle | Auto-density reduction, disable on very low-end |
| Terminal latency | <50ms | Keyboard input lag | Optimize command handler, batch DOM updates |
| Stats refresh | Smooth (<100ms) | Every 5s update | Debounce updates, avoid blocking main thread |

---

## Testing Checklist

### Automated Tests
- [ ] `npm run build` passes (no build errors)
- [ ] `npx tsc --noEmit` passes (no TypeScript errors)
- [ ] Browser console clean (no errors, optional warnings OK)
- [ ] All 4 widgets render without crashing

### Functional Tests (Manual)
- [ ] Terminal: Type each command, verify output
- [ ] Terminal: Arrow keys cycle history correctly
- [ ] Canvas: Sliders update visualization in real-time
- [ ] Canvas: Window resize doesn't cause jank
- [ ] Pipeline: Button triggers animation, particles flow smoothly
- [ ] Stats: Counters animate on page load, metrics update every 5s

### Performance Tests
- [ ] Lighthouse: Run after Phase 2 complete, score ≥90
- [ ] Desktop: Chrome DevTools Performance, 60fps animations verified
- [ ] Mobile: DevTools throttle (slow 4G), smooth interactions, no excessive CPU

### Responsive Tests
- [ ] 320px (mobile): All widgets work, no horizontal scroll
- [ ] 768px (tablet): Responsive layout, sliders functional
- [ ] 1440px (desktop): All widgets visible, floating window positioned correctly

### Browser Tests (If Available)
- [ ] Chrome: Primary target, 60fps expected
- [ ] Firefox: Canvas rendering, performance acceptable
- [ ] Safari (iOS): Mobile performance, Framer Motion smooth

---

## Common Pitfalls

| Pitfall | Prevention |
|---------|-----------|
| Canvas blocks main thread | Use requestAnimationFrame, offload to Web Worker (optional) |
| Mobile jank due to density | Auto-reduce density if FPS <50, monitor continuously |
| Lighthouse regression >5pts | Profile after each plan, optimize before proceeding |
| Terminal history not persisting | Test sessionStorage manually (DevTools > Application tab) |
| Pipeline animation timing off | Use requestAnimationFrame + pre-calculated timeline |
| Stats counters not animating | Verify Framer Motion `useMotionValue` setup, check stagger duration |
| Responsive layout broken at certain widths | Test CSS Grid breakpoints, use DevTools device emulation |

---

## Rollback/Debug Strategy

If something goes wrong:

1. **Check git status** — What changed since last working commit?
2. **Verify Phase 1 baseline** — Is foundation still stable?
3. **Isolate component** — Does issue reproduce in isolation?
4. **Check Lighthouse** — Did performance regression cause the issue?
5. **Browser DevTools** — Console errors, Performance tab for jank, Network tab for loading
6. **Roll back to last good commit** — `git checkout <commit>` and retry

---

## Success Metrics

**Phase 2 is complete when:**

- ✅ All 4 widgets rendering on home page
- ✅ Terminal executes all commands, keyboard nav works
- ✅ Canvas renders at 60fps (desktop), sliders update smoothly
- ✅ Pipeline animates ~1.4s, particles flow through all nodes
- ✅ Stats display 6 cards, counters animate, metrics update every 5s
- ✅ All widgets responsive (320px–1440px, no horizontal scroll)
- ✅ Lighthouse score ≥90 (no regression from Phase 1)
- ✅ Zero console errors or warnings
- ✅ Git commits atomic and well-documented
- ✅ Ready to proceed to Phase 3 (Project Showcase)

---

## Next Steps

1. **Confirm readiness** — Check "Before Starting" checklist above
2. **Start Phase 2** — Run `/gsd-execute-phase 2` (or individual plans if sequential)
3. **Monitor progress** — Check daily for regressions, performance issues
4. **Test integration** — After Wave 1, verify all 3 widgets render on home page
5. **Complete Wave 2** — Stats dashboard (Plan 04)
6. **Final QA** — Lighthouse, responsive, browser compatibility
7. **Hand off to Phase 3** — Ready for Project Showcase

---

## Questions?

- See **PHASE-2-PLAN.md** for complete phase overview
- See **INDEX.md** for document navigation
- See individual **02-0X-PLAN.md** files for task-by-task details
- See **.planning/REQUIREMENTS.md** for acceptance criteria

---

**Phase 2 Status:** ✅ Ready for Execution  
**Start Date:** Nov 11, 2026  
**Target Completion:** Nov 18, 2026  
**Duration:** 7 days  

**Execute with:** `/gsd-execute-phase 2`
