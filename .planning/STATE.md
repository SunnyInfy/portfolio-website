# Developer Portfolio Website - STATE.md

**Project ID:** `portfolio-site-2026`  
**Current Status:** Re-aiming — v1 shipped static; v2 "Living Portfolio" planned  
**Last Updated:** 2026-11-07  
**Next Milestone:** Plan & execute [ROADMAP-V2.md](ROADMAP-V2.md) (ambition-first rebuild)

> **Direction change (2026-11-07):** v1 built a correct but _static_ site below the
> intended ambition. North star is now [DESIGN-REFERENCE.md](DESIGN-REFERENCE.md)
> (feels-alive, GPU hero, living widgets) themed by [IDENTITY.md](IDENTITY.md)
> (math, chess, AI tools, automation). Ceiling-capping constraints retired in
> [config.json](config.json): `no_three_js` → GPU allowed; perf gates → ambition-gated.
> Next: fill IDENTITY TODOs, then `/gsd-plan-phase 1` against ROADMAP-V2.

---

## Project Tracking

### Timeline Progress

- **Kickoff:** 2026-11-04 ✅
- **Phase 1 Target:** 2026-11-11
- **Phase 2 Target:** 2026-11-18
- **Phase 3 Target:** 2026-11-25
- **Phase 4 Target:** 2026-12-02
- **Phase 5 Target & Launch:** 2026-12-09

### Phase Status

| Phase | Title                    | Status        | Start  | End    | Owner |
| ----- | ------------------------ | ------------- | ------ | ------ | ----- |
| 1     | Foundation & Core Layout | ✅ Built      | Nov 04 | Nov 05 | You   |
| 2     | Interactive Widgets      | ✅ Built      | Nov 05 | Nov 05 | You   |
| 3     | Project Showcase         | ✅ Built      | Nov 05 | Nov 05 | You   |
| 4     | Contact & Integration    | ✅ Built\*    | Nov 05 | Nov 05 | You   |
| 5     | Performance & Deployment | ◑ Partial\*\* | Nov 05 | —      | You   |

\* Phase 4: code complete; needs a real Formspree form ID + OG image asset for live delivery/previews.  
\*\* Phase 5: autonomous parts done (bundle analyzer, Vercel Analytics + Speed Insights components, lazy-loading, reduced-motion, next/font). Remaining need accounts: Sentry install, Vercel production deploy, dashboard analytics enablement, and manual WCAG/cross-browser/Lighthouse QA.

### Build Status (autonomous run, 2026-11-05)

- `npm run build` ✅ passes (Next.js 14.2.35, 7/7 static pages)
- First Load JS for `/`: **148 kB** (target <200 kB) ✅
- Shared JS: 87.4 kB; `/robots.txt` + `/sitemap.xml` generate ✅
- Typecheck (`tsc --noEmit`) ✅ clean
- Heavy widgets (canvas, DAG) code-split via `next/dynamic`

### Pending user actions before launch

1. Replace placeholder content (name, bio, projects in `src/lib/data/projects.ts`, social links in `src/lib/data/social.ts`, metadata/JSON-LD).
2. Set `NEXT_PUBLIC_FORMSPREE_ID` + `NEXT_PUBLIC_SITE_URL` in `.env.local`.
3. Add `public/og-image.png` (1200×630) + custom favicon.
4. (Optional) Install Sentry: `npx @sentry/wizard@latest -i nextjs` (disable Replay, low trace sampling).
5. Deploy to Vercel; enable Web Analytics + Speed Insights in the dashboard.
6. Run final WCAG / cross-browser / Lighthouse QA (Phase 5 Plan 04).

---

## Current Phase: PROJECT INITIALIZATION ✅

### Completed Tasks

- [x] Created `.planning/PROJECT.md` — project vision and context
- [x] Created `.planning/REQUIREMENTS.md` — user stories and acceptance criteria
- [x] Created `.planning/ROADMAP.md` — phase breakdown and timeline
- [x] Created `.planning/config.json` — workflow configuration
- [x] Initialized git repository
- [x] Established project directory structure

### Next Immediate Actions

1. **Phase 1 Planning:** Run `/gsd-plan-phase 1` to create detailed task breakdown
2. **Phase 1 Execution:** Run `/gsd-execute-phase 1` to start implementation
3. **Checkpoint:** Verify Phase 1 with `/gsd-verify-work`

---

## Key Decisions Made

### Architecture Decisions

| Decision       | Option Chosen                         | Rationale                                                | Status         |
| -------------- | ------------------------------------- | -------------------------------------------------------- | -------------- |
| Framework      | Next.js 14+ App Router                | Native TS support, auto-optimization, Vercel integration | ✅             |
| Styling        | Tailwind CSS v4                       | Utility-first, DX, dark mode built-in                    | ✅             |
| Animation      | Framer Motion                         | Industry standard, smooth 60 FPS, great DX               | ✅             |
| Icons          | Lucide React                          | 300+ modern icons, tree-shakeable, consistent            | ✅             |
| Theme          | Dark-only (Obsidian #07090e)          | Cyberpunk aesthetic, reduces eye strain, modern          | ✅             |
| Deployment     | Vercel Primary / Cloudflare Secondary | Free tier, auto-deploy, edge functions, CDN              | ✅             |
| Canvas Library | Canvas API (no Three.js)              | Keep bundle small, Lorentz/Perlin native                 | ✅             |
| DAG Library    | React Flow or Custom SVG              | Balance complexity vs. control                           | ⏳ TBD Phase 2 |

### Tech Stack Locked In

```
Frontend:        Next.js 14 + React + TypeScript
Styling:         Tailwind CSS v4 + Lucide Icons
Animation:       Framer Motion
Components:      shadcn-inspired (headless, accessible)
Fonts:           Geist Sans/Mono (or Inter + JetBrains Mono)
Deployment:      Vercel (Cloudflare Pages as backup)
Package Manager: npm (locked versions)
Testing:         Vitest + RTL
Linting:         ESLint + Prettier
```

### Open Decisions (For Phase Planning)

| Decision         | Options                                  | Impact                        | Owner | Deadline        |
| ---------------- | ---------------------------------------- | ----------------------------- | ----- | --------------- |
| Vite vs Next.js  | Next.js AppRouter (chosen), Vite + React | Bundle size, SSG capability   | You   | Phase 1 Kickoff |
| Canvas Algorithm | Lorentz Attractor vs Perlin Noise        | Visual aesthetic, performance | You   | Phase 2 Start   |
| DAG Library      | React Flow vs Custom SVG + Framer        | Bundle size, customization    | You   | Phase 2 Start   |
| Email Backend    | Formspree vs SendGrid vs Discord Webhook | Privacy, cost, complexity     | You   | Phase 4 Start   |
| Analytics        | Vercel Analytics vs Plausible vs Sentry  | Compliance, features          | You   | Phase 5 Start   |

---

## Design System Reference

### Color Palette (Locked)

```css
/* Obsidian Base */
--bg-primary: #07090e; /* Deep void */
--bg-surface: #0f1418; /* Slightly lighter card background */
--bg-hover: #1a1f2e; /* Hover state */

/* Text */
--text-primary: #f5f5f5; /* Off-white */
--text-secondary: #a0a0a0; /* Gray */
--text-muted: #6b7280; /* Darker gray */

/* Neon Accents */
--accent-cyan: #00d4ff; /* Bright cyan */
--accent-magenta: #ff006e; /* Hot magenta */
--accent-lime: #00ff41; /* Neon lime */

/* Utilities */
--border: #1a1f2e; /* Subtle borders */
--success: #00ff41; /* Lime green */
--warning: #ffb700; /* Amber */
--error: #ff1744; /* Red */
```

### Typography (Locked)

- **Headlines:** Monospace (JetBrains Mono), Bold, 3.5rem - 2rem
- **Body:** Sans-serif (Inter/Geist), Regular, 1rem
- **Small:** 0.875rem
- **Code/Terminal:** JetBrains Mono, 0.875rem

### Spacing System

- Base: 4px (0.25rem)
- Common: 8px, 16px, 24px, 32px, 48px, 64px

### Animation Speeds

- Quick: 200ms
- Standard: 300ms
- Emphasis: 500ms

---

## Documentation Index

### Planning Documents

- **PROJECT.md** — Project context, vision, success metrics
- **REQUIREMENTS.md** — User stories, acceptance criteria, UAT
- **ROADMAP.md** — Phase breakdown, dependencies, timeline
- **STATE.md** — This document, tracking and decisions

### Phase Plans (To Be Created)

- **PHASE-1-PLAN.md** — Detailed tasks, subtasks, estimates
- **PHASE-2-PLAN.md** — Widget implementation breakdown
- **PHASE-3-PLAN.md** — Project grid and filtering details
- **PHASE-4-PLAN.md** — Form and integration tasks
- **PHASE-5-PLAN.md** — Optimization and deployment tasks

### Phase Logs (To Be Created During Execution)

- **PHASE-1-LOG.md** — Execution notes, blockers, solutions
- **PHASE-2-LOG.md**
- **PHASE-3-LOG.md**
- **PHASE-4-LOG.md**
- **PHASE-5-LOG.md**

### Research & Analysis

- **research/SUMMARY.md** — Ecosystem research findings
- **BUNDLE-REPORT.md** — Bundle size analysis (Phase 5)
- **PERFORMANCE-AUDIT.md** — Lighthouse and Web Vitals (Phase 5)
- **QA-CHECKLIST.md** — Final QA before launch (Phase 5)
- **DEPLOYMENT.md** — Deployment procedures and monitoring (Phase 5)

---

## Risk Register & Mitigations

### High Impact Risks

| ID  | Risk                                            | Impact | Probability | Mitigation                                                                                         |
| --- | ----------------------------------------------- | ------ | ----------- | -------------------------------------------------------------------------------------------------- |
| R1  | Canvas visualization performance slow on mobile | Medium | Medium      | Profile early with DevTools, implement simplified mobile version, consider OffscreenCanvas         |
| R2  | Lighthouse score <95 (performance)              | High   | Medium      | Build with performance in mind (lazy-load heavy components), use Image optimization, minify assets |
| R3  | Framer Motion bundle bloat                      | Low    | Low         | Tree-shake unused animations, import only needed features                                          |
| R4  | Email submission backend fails                  | Medium | Low         | Test form early in Phase 4, have fallback (Discord webhook), implement retry logic                 |
| R5  | Vercel deployment slowness or downtime          | Low    | Low         | Use Cloudflare Pages as backup, enable error pages, set up status page monitoring                  |

### Medium Impact Risks

| ID  | Risk                                          | Impact | Probability | Mitigation                                                                             |
| --- | --------------------------------------------- | ------ | ----------- | -------------------------------------------------------------------------------------- |
| R6  | Mobile hamburger menu animation janky         | Low    | Medium      | Use Radix UI Dialog, test on real devices, reduce animation duration                   |
| R7  | Project images don't load (broken links)      | Low    | Medium      | Use Next.js Image component, verify image URLs early, have placeholder fallback        |
| R8  | SEO metadata not picked up by crawlers        | Low    | Low         | Use Next.js Metadata API, test with og preview tools, verify robots.txt                |
| R9  | Terminal command system hard to extend        | Medium | Low         | Document command architecture, create command registry pattern, keep extensible        |
| R10 | Team stakeholder wants feature not in roadmap | Medium | Medium      | Scope creep clause in requirements, use backlog for v2 features, prioritize ruthlessly |

---

## Dependencies & Blockers

### External Dependencies

- **Vercel Account:** Required for Phase 1 (hosting)
- **Custom Domain:** Optional for Phase 1, required for Phase 5 (if desired)
- **Email Service:** Formspree/SendGrid account needed Phase 4
- **Analytics:** Vercel Analytics free tier (no setup needed)
- **GitHub Repository:** Required from start (for version control)

### Internal Dependencies

```
Phase 1 (Foundation)
 ├─→ Phase 2 (Widgets)
 ├─→ Phase 3 (Projects)
 ├─→ Phase 4 (Contact)
 └─→ Phase 5 (Performance & Deploy)
```

- Phase 1 **blocks** all others
- Phases 2, 3, 4 can run **in parallel** after Phase 1
- Phase 5 **requires** all phases complete

### No External Blockers Currently 🟢

---

## Communication & Handoff

### Stakeholders

- **Product Owner:** You
- **Developer:** You
- **Designer:** You (Dark theme reference provided)
- **QA/Tester:** Manual + automated tests

### Review Gates

- **Phase 1:** Navbar + Hero rendering, mobile responsive, Vercel preview live
- **Phase 2:** Terminal, canvas, DAG, stats components functional and smooth
- **Phase 3:** Project grid with filtering, modal working, images optimized
- **Phase 4:** Form submits, email received, OG metadata working
- **Phase 5:** Lighthouse ≥95, production URL live, analytics tracking

### Documentation Handoff

After each phase:

1. Create PHASE-N-LOG.md with execution notes
2. Update STATE.md with progress
3. Document any tech decision changes
4. Commit with atomic message to `.planning/` branch
5. Tag milestone commit (e.g., `phase-1-complete`)

---

## Performance Targets (Confirmed)

| Metric                        | Target      | Why                               |
| ----------------------------- | ----------- | --------------------------------- |
| Lighthouse Performance        | ≥95         | Industry benchmark for fast sites |
| Time to Interactive (TTI)     | <1.5s (4G)  | Modern web standard               |
| First Contentful Paint (FCP)  | <800ms (4G) | Prevents bounce rate              |
| Cumulative Layout Shift (CLS) | <0.05       | Smooth, stable UI                 |
| First Input Delay (FID)       | <100ms      | Responsive interactions           |
| Bundle Size (gzipped)         | <200KB      | Fast download on mobile           |
| Animation Frame Rate          | 60 FPS      | Smooth motion feels native        |

---

## Project Memory & Context

### Why This Portfolio?

- **Problem:** Standard portfolios don't showcase interactive skills; they're text-heavy
- **Solution:** Build an immersive, technically impressive portfolio that IS the demo
- **Competitive Edge:** Cyberpunk dark theme + interactive widgets = memorable, differentiated

### Guiding Principles

1. **Performance First:** Every optimization compounds; ship fast or ship nothing
2. **Mobile-First Design:** 60% of traffic from mobile; optimize for that
3. **Accessibility Always:** WCAG 2.1 AA from day one; not bolted on later
4. **Quality Over Speed:** Prefer complete feature to rushed incomplete features
5. **Ruthless Scope:** If it's not in ROADMAP, it's not in Phase 1

---

## Next Checkpoint

**When:** After you run `/gsd-plan-phase 1`  
**What:** Detailed Phase 1 task breakdown, time estimates, GitHub Issues  
**Who:** You + AI planning agent  
**Output:** `.planning/PHASE-1-PLAN.md`

---

**Project Manager:** You  
**Last Review:** 2026-11-04  
**Status:** ✅ Ready for Phase 1 Planning  
**Approval:** ✅ Approved
