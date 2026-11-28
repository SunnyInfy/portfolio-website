# Phase 5: Performance & Deployment — Complete Plan

**Phase Goal:** Optimize for Lighthouse ≥95, deploy to production on Vercel, and set up monitoring

**Target Completion:** 7 days (Dec 02 - Dec 09) — **final phase / launch**

**Owner:** You

**Depends On:** Phases 1-4 complete (all features built and integrated)

---

## Overview

Phase 5 breaks down into **4 plans** across **3 execution waves**. Optimization work
(performance + bundle) runs first in parallel, then production deployment + monitoring, then
final accessibility/QA and go-live.

### Plan Breakdown

| Plan | Title | Wave | Duration | Depends On | Status |
|------|-------|------|----------|-----------|--------|
| **01** | Performance & Core Web Vitals | 1 | 3-4 hours | — | Ready |
| **02** | Bundle Analysis & Code-Splitting | 1 | 2-3 hours | — | Ready |
| **03** | Deploy + Analytics + Sentry | 2 | 2-3 hours | 01, 02 | Ready |
| **04** | Accessibility, Final QA & Launch | 3 | 2-4 hours | 03 | Ready |

### Execution Waves

**Wave 1 (Days 1-3, Parallel) — Optimize:**
- ✅ **Plan 01**: Lighthouse perf, fonts, images, render-blocking, CLS, reduced-motion
- ✅ **Plan 02**: Bundle analyzer, tree-shake Lucide, lazy-load heavy widgets (canvas/DAG)
- *Both tune the production build; no blocking dependency*

**Wave 2 (Days 4-5) — Ship + Monitor:**
- ✅ **Plan 03**: Vercel production deploy, domain, Web Analytics + Speed Insights, Sentry
- *Deploys the optimized build and wires monitoring*

**Wave 3 (Days 6-7) — Verify + Launch:**
- ✅ **Plan 04**: WCAG 2.1 AA audit, cross-browser QA, security audit, UAT, go-live
- *Final gate before declaring the project done*

---

## Key Implementation Decisions (user-confirmed)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Hosting | **Vercel** | Native Next.js, zero-config, auto previews (PROJECT.md primary) |
| Analytics | **Vercel Web Analytics** (`@vercel/analytics/next`) | Built-in, privacy-friendly, free page views |
| Performance insights | **Vercel Speed Insights** (`@vercel/speed-insights`) | Real-user Core Web Vitals; complements Lighthouse |
| Error tracking | **Sentry** (`@sentry/nextjs` via wizard) | Client/server/edge capture + source maps + alerts |
| Research | Done (Sentry + Vercel Analytics docs) | Setup details grounded in current docs |

**Sentry notes (from research):** Install with `npx @sentry/wizard@latest -i nextjs`. It
creates `instrumentation-client.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`,
`instrumentation.ts` (`onRequestError`), and `app/global-error.tsx`, and wraps `next.config`
with `withSentryConfig`. To protect the performance budget: **disable Session Replay**,
set `tracesSampleRate` low in production (e.g. 0.1), and keep `SENTRY_AUTH_TOKEN` out of git.

**Vercel Analytics notes (from research):** `npm i @vercel/analytics`, add `<Analytics />`
from `@vercel/analytics/next` in the root layout `<body>`, and **enable Web Analytics in the
Vercel dashboard**. Custom events (`track()`) require a Pro plan — page views work on free.

---

## Phase 5 Success Criteria

### Performance (US-5.1, US-5.2)
- ✅ Lighthouse ≥95 in all four categories (Performance, Accessibility, Best Practices, SEO)
- ✅ Bundle size <200KB gzipped
- ✅ TTI <1.5s, FCP <800ms on 4G; CLS <0.05; INP/FID low
- ✅ Animations hold 60 FPS; `prefers-reduced-motion` respected

### Accessibility (US-5.4 / WCAG 2.1 AA)
- ✅ Full keyboard navigation; visible focus indicators
- ✅ Semantic HTML + ARIA where needed; images have alt text; labels associated
- ✅ Contrast ≥4.5:1 body / ≥3:1 large text; no color-only information

### Deployment & Monitoring (ROADMAP 5.5, 5.6)
- ✅ Deployed to Vercel production with HTTPS; auto-deploy on `main`
- ✅ Custom domain working (if provided)
- ✅ Vercel Web Analytics + Speed Insights active
- ✅ Sentry capturing client/server/edge errors with source maps

### Launch (ROADMAP 5.7)
- ✅ All UAT items pass; cross-browser verified (Chrome, Safari, Firefox, Edge)
- ✅ Security check: no XSS/injection; safe external links; no secrets in client
- ✅ No console errors or warnings; live production URL confirmed

---

## Detailed Plan Summaries

### Plan 01: Performance & Core Web Vitals
**File:** `.planning/phases/05-performance-deployment/05-01-PLAN.md`
**Requirement:** US-5.1, US-5.2, US-5.3 (mobile perf)

**Key Deliverables:**
1. Lighthouse baseline + prioritized fixes
2. Font optimization (`next/font`, preload, `display: swap`)
3. Image/asset audit (formats, sizes, lazy, no CLS)
4. Remove render-blocking resources; defer non-critical JS
5. `prefers-reduced-motion` handling across Framer Motion animations
6. `PERFORMANCE-AUDIT.md` with before/after metrics

---

### Plan 02: Bundle Analysis & Code-Splitting
**File:** `.planning/phases/05-performance-deployment/05-02-PLAN.md`
**Requirement:** US-5.1 (bundle <200KB)

**Key Deliverables:**
1. `@next/bundle-analyzer` wired via env flag
2. Tree-shake Lucide (named imports only) and audit heavy deps
3. `next/dynamic` lazy-load for heavy widgets (canvas, DAG) with SSR off where apt
4. Verify <200KB gzipped first-load JS
5. `BUNDLE-REPORT.md` with the analysis

---

### Plan 03: Deploy + Analytics + Sentry
**File:** `.planning/phases/05-performance-deployment/05-03-PLAN.md`
**Requirement:** ROADMAP 5.5, 5.6

**Key Deliverables:**
1. Vercel production project, env vars, auto-deploy on `main`, previews
2. Custom domain + HTTPS (if provided)
3. Vercel Web Analytics (`@vercel/analytics/next`) + Speed Insights
4. Sentry via wizard (client/server/edge + source maps), Replay disabled, low trace sampling
5. `DEPLOYMENT.md` documenting the setup

---

### Plan 04: Accessibility, Final QA & Launch
**File:** `.planning/phases/05-performance-deployment/05-04-PLAN.md`
**Requirement:** US-5.4, ROADMAP 5.7

**Key Deliverables:**
1. WCAG 2.1 AA audit + fixes (keyboard, focus, contrast, alt, labels)
2. Cross-browser QA (Chrome, Safari, Firefox, Edge) + mobile devices
3. Security pass (XSS/injection, link safety, no client secrets)
4. UAT checklist from REQUIREMENTS.md
5. `QA-CHECKLIST.md`; final Lighthouse ≥95; go-live confirmation

---

## File / Config Touchpoints

```
next.config.js                        # bundle-analyzer + withSentryConfig (Plan 02/03)
src/app/layout.tsx                    # next/font, <Analytics/>, <SpeedInsights/> (Plan 01/03)
src/app/global-error.tsx              # Sentry render-error capture (Plan 03)
instrumentation.ts                    # Sentry register + onRequestError (Plan 03)
instrumentation-client.ts             # Sentry browser init (Plan 03)
sentry.server.config.ts               # Sentry Node init (Plan 03)
sentry.edge.config.ts                 # Sentry Edge init (Plan 03)
src/components/widgets/*              # next/dynamic lazy-load (Plan 02)
.env.example                          # SENTRY_* , NEXT_PUBLIC_SITE_URL (Plan 03)
.planning/PERFORMANCE-AUDIT.md        # Plan 01
.planning/BUNDLE-REPORT.md            # Plan 02
.planning/DEPLOYMENT.md               # Plan 03
.planning/QA-CHECKLIST.md             # Plan 04
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Lighthouse <95 after fixes | Medium | High | Profile iteratively; address top opportunities first; defer heavy widgets |
| Sentry bloats the bundle | Medium | Medium | Disable Session Replay; tree-shake; low trace sampling; measure first-load JS |
| Canvas/DAG widgets hurt TTI | Medium | Medium | `next/dynamic` lazy-load with SSR off; load on interaction/in-view |
| Source maps expose code | Low | Low | Sentry uploads + hides source maps from public; auth token gitignored |
| Custom analytics events need Pro | Low | Low | Rely on page views (free); custom events optional/deferred |
| Deploy secrets leak | Low | High | Only `NEXT_PUBLIC_*` client-side; `SENTRY_AUTH_TOKEN` in Vercel env, not git |
| Reduced-motion not honored | Medium | Medium | Gate Framer animations on `useReducedMotion()`; test with OS setting |

---

## Commit Strategy

```
perf(05-01): optimize fonts, images, and core web vitals
perf(05-02): add bundle analyzer and lazy-load heavy widgets
chore(05-03): deploy to Vercel with analytics and Sentry monitoring
chore(05-04): accessibility audit, final QA, and launch
```

---

## Deferred Ideas (not in Phase 5)

- **Custom analytics events** (`track()` on form submit / project click) — needs Vercel Pro; backlog.
- **Sentry Session Replay** — disabled for bundle budget; enable later if debugging needs it.
- **Lighthouse CI** — synthetic monitoring in CI; nice-to-have; backlog.
- **Plausible/PostHog** — alternative analytics; not needed alongside Vercel Analytics.

---

## Project Completion

Phase 5 is the final phase. On completion the portfolio is **live in production**, optimized
(Lighthouse ≥95), monitored (Analytics + Speed Insights + Sentry), and verified (WCAG AA,
cross-browser, UAT). After the go-live confirmation, run `/gsd-complete-milestone` to archive
the v1.0.0 milestone.

**After execution:** generate `05-0N-SUMMARY.md` per plan, run phase verification, confirm the
live URL, then close out the milestone.
