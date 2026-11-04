# Developer Portfolio Website - Quick Reference Card

## 🚀 Project at a Glance

**Project:** Developer Portfolio Website  
**Timeline:** 5 weeks (Nov 04 - Dec 09, 2026)  
**Phases:** 5  
**Status:** ✅ Planning Complete → Ready for Phase 1  
**Repo:** Initialized at current working directory

---

## 📋 Core Artifacts (In `.planning/`)

| File | Purpose | Key Info |
|------|---------|----------|
| **PROJECT.md** | Vision & goals | Tech stack locked, metrics defined |
| **REQUIREMENTS.md** | User stories & UAT | 15+ stories, 50+ criteria |
| **ROADMAP.md** | Phase breakdown | 5 phases × 7 days each |
| **STATE.md** | Tracking & decisions | Status, risks, decisions log |
| **config.json** | Tech configuration | All tech decisions in JSON |
| **research/SUMMARY.md** | Competitive analysis | Ecosystem & best practices |
| **WORKFLOW-SUMMARY.md** | This workflow recap | Overview & next steps |

---

## 🎯 Tech Stack (LOCKED)

```
Frontend:     Next.js 14 App Router + React + TypeScript
Styling:      Tailwind CSS v4 (dark: #07090e, accents: neon)
Animation:    Framer Motion
Icons:        Lucide React (300+)
Fonts:        Inter + JetBrains Mono
Canvas:       Native Canvas API
DAG:          React Flow or custom SVG
Deployment:   Vercel (primary) | Cloudflare Pages (backup)
```

---

## 🎨 Design System (LOCKED)

- **Base:** #07090e (obsidian void)
- **Text:** #f5f5f5 (off-white)
- **Accents:** Cyan (#00d4ff), Magenta (#ff006e), Lime (#00ff41)
- **Theme:** Dark-only, cyberpunk aesthetic
- **Mobile:** Fully responsive (320px+)

---

## 📊 Performance Targets (LOCKED)

| Metric | Target | Why |
|--------|--------|-----|
| Lighthouse | ≥95 | All categories |
| TTI | <1.5s | Time to Interactive (4G) |
| FCP | <800ms | First Contentful Paint (4G) |
| CLS | <0.05 | Cumulative Layout Shift |
| FID | <100ms | First Input Delay |
| Bundle | <200KB | Gzipped size |
| FPS | 60 | Animation frame rate |

---

## 🔄 5-Phase Timeline

| Phase | Timeline | Focus | Status |
|-------|----------|-------|--------|
| 1 | Nov 04-11 | Foundation & Layout | 📋 Planned |
| 2 | Nov 11-18 | Interactive Widgets | 🔒 Blocked |
| 3 | Nov 18-25 | Project Showcase | 🔒 Blocked |
| 4 | Nov 25-Dec 02 | Contact & Integration | 🔒 Blocked |
| 5 | Dec 02-09 | Performance & Deploy | 🔒 Blocked |

---

## ✨ Key Differentiators

1. **Terminal Widget** — Playful, interactive CLI
2. **Canvas Visualizer** — Lorentz Attractor or Perlin noise
3. **Pipeline DAG** — AI/automation workflow diagram
4. **Bento Stats Dashboard** — Performance metrics
5. **Cyberpunk Aesthetic** — Obsidian + neon (trending, unique)

---

## 📚 User Stories by Epic

### Epic 1: Homepage & First Impressions
- US-1.1: Hero section with eye-catching intro
- US-1.2: Dark theme with cyberpunk aesthetic
- US-1.3: Responsive navigation bar

### Epic 2: Interactive Widgets
- US-2.1: Floating terminal widget
- US-2.2: Generative canvas visualizer
- US-2.3: AI/Automation pipeline DAG
- US-2.4: Live performance stats dashboard

### Epic 3: Project Showcase
- US-3.1: Projects grid with tech stacks
- US-3.2: Project filtering by technology
- US-3.3: Detailed project modal

### Epic 4: Contact & Professional Links
- US-4.1: Contact form
- US-4.2: Social & professional links
- US-4.3: SEO & metadata

### Epic 5: Performance & Responsiveness
- US-5.1: Fast initial load
- US-5.2: Smooth 60 FPS animations
- US-5.3: Mobile responsiveness
- US-5.4: Accessibility (WCAG 2.1 AA)

---

## ⚡ Quick Commands

### Next Immediate Step
```bash
/gsd-plan-phase 1
```
Creates `.planning/PHASE-1-PLAN.md` with detailed tasks and subtasks.

### Then Execute Phase 1
```bash
/gsd-execute-phase 1
```
Runs all Phase 1 tasks, creates `.planning/PHASE-1-LOG.md`.

### Verify Phase Completion
```bash
/gsd-verify-work
```
Checks UAT against REQUIREMENTS.md.

### Workflow Pattern (All Phases)
1. Plan: `/gsd-plan-phase N`
2. Execute: `/gsd-execute-phase N`
3. Verify: `/gsd-verify-work`
4. Next: Repeat for N+1

---

## 🎯 Phase 1 Scope Preview

**What Phase 1 Delivers:**
- Next.js App Router project setup
- Dark theme with Tailwind configuration
- Responsive navbar (desktop + mobile hamburger)
- Hero section with Framer Motion animations
- Basic layout structure (sections for projects, contact, etc.)
- Vercel deployment skeleton

**Success Criteria:**
- ✅ Dark theme applied everywhere
- ✅ Navbar responsive and sticky
- ✅ Hero animates smoothly on load
- ✅ Mobile responsive (320px+)
- ✅ No console errors
- ✅ Vercel preview URL working
- ✅ Lighthouse ≥90

---

## 🚀 Competitive Advantages

This portfolio will stand out because:

1. **Interactive Elements** — Terminal, canvas, DAG (most portfolios are static text)
2. **Cyberpunk Aesthetic** — Trending dark mode with neon (memorable, modern)
3. **Performance Focus** — Obsidian + neon theme actually renders faster (less white = less power on OLED)
4. **Mobile-First** — Aggressive mobile optimization (60% of traffic from mobile)
5. **Accessibility** — WCAG 2.1 AA from day 1 (inclusive design = better UX)

---

## ⚠️ Risk Highlights

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Canvas perf slow on mobile | Medium | Profile early, simplify mobile version |
| Bundle bloat | Low | Tree-shake icons, lazy-load heavy components |
| Mobile animations janky | Low | Test on real devices, reduce animation duration |
| Lighthouse <95 | High | Build with perf in mind, measure early |
| Email backend fails | Medium | Test early, have fallback (Discord webhook) |

---

## 📖 Document Guide

**Start Here:**
- WORKFLOW-SUMMARY.md (this overview)
- PROJECT.md (project vision and context)

**For Requirements:**
- REQUIREMENTS.md (all user stories and UAT)
- config.json (tech details)

**For Planning:**
- ROADMAP.md (all 5 phases)
- STATE.md (decisions and tracking)

**For Research:**
- research/SUMMARY.md (competitive analysis, ecosystem)

**During Execution:**
- PHASE-N-PLAN.md (detailed tasks for phase N)
- PHASE-N-LOG.md (execution notes and blockers)

---

## ✅ Approval & Sign-Off

**Project Status:** ✅ **APPROVED FOR PHASE 1**

- [x] Project vision defined
- [x] Requirements documented
- [x] Roadmap created
- [x] Tech stack validated
- [x] Research completed
- [x] Risk register established
- [x] Git repository initialized
- [x] No blocking dependencies

**Next Milestone:** Phase 1 Complete (Nov 11, 2026)

**Command to Proceed:** `/gsd-plan-phase 1`

---

**Project Owner:** You  
**Created:** 2026-11-04  
**Version:** 1.0.0  
**Status:** 🟢 Ready to Build

