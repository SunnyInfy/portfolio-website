# Phase 5: Performance & Deployment — Document Index

**Phase:** 05-performance-deployment  
**Duration:** 7 days (Dec 02 - Dec 09) — **final phase / launch**  
**Status:** 📋 Ready for Execution  

---

## Master Plan

- **[PHASE-5-PLAN.md](./PHASE-5-PLAN.md)** — Complete overview, 4-plan breakdown, decisions, risk register, success criteria, project completion

## Individual Plans (Execution Files)

| Plan | Focus | Duration | Wave | Depends On | Status |
|------|-------|----------|------|-----------|--------|
| **[05-01-PLAN.md](./05-01-PLAN.md)** | Performance & Core Web Vitals | 3-4h | 1 | — | 📋 Ready |
| **[05-02-PLAN.md](./05-02-PLAN.md)** | Bundle Analysis & Code-Splitting | 2-3h | 1 | — | 📋 Ready |
| **[05-03-PLAN.md](./05-03-PLAN.md)** | Deploy + Analytics + Sentry | 2-3h | 2 | 01, 02 | 📋 Ready |
| **[05-04-PLAN.md](./05-04-PLAN.md)** | Accessibility, Final QA & Launch | 2-4h | 3 | 03 | 📋 Ready |

## Execution Summaries (Generated After Completion)

- **05-01-SUMMARY.md** — Performance optimization results
- **05-02-SUMMARY.md** — Bundle audit results
- **05-03-SUMMARY.md** — Deployment + monitoring setup
- **05-04-SUMMARY.md** — Accessibility + QA + launch sign-off

## Deliverable Documents (Generated During Execution)

| Document | Plan | Contents |
|----------|------|----------|
| `.planning/PERFORMANCE-AUDIT.md` | 01 | Before/after Lighthouse + CWV |
| `.planning/BUNDLE-REPORT.md` | 02 | Bundle composition + savings |
| `.planning/DEPLOYMENT.md` | 03 | Vercel setup, env, domain, monitoring |
| `.planning/QA-CHECKLIST.md` | 04 | A11y, cross-browser, security, UAT sign-off |

## Quick Reference

### Config / File Touchpoints

```
next.config.js                   # withSentryConfig(withBundleAnalyzer(nextConfig)) (02/03)
src/app/layout.tsx               # next/font, <Analytics/>, <SpeedInsights/> (01/03)
src/app/global-error.tsx         # Sentry render-error capture (03)
instrumentation.ts               # Sentry register + onRequestError (03)
instrumentation-client.ts        # Sentry browser init (replay off) (03)
sentry.server.config.ts          # Sentry Node init (03)
sentry.edge.config.ts            # Sentry Edge init (03)
src/app/page.tsx                 # next/dynamic lazy widgets (02)
src/lib/hooks/useReducedMotion.ts# reduced-motion gate (01)
.env.example                     # SENTRY_DSN, NEXT_PUBLIC_SITE_URL (03)
```

### Confirmed Decisions

| Decision | Choice |
|----------|--------|
| Hosting | Vercel |
| Analytics | Vercel Web Analytics + Speed Insights |
| Error tracking | Sentry (Replay off, low trace sampling) |
| Research | Done (Sentry + Vercel docs) |

### Requirement Traceability

| Requirement | Plan | What delivers it |
|-------------|------|------------------|
| US-5.1 Fast load / <200KB | 01 + 02 | CWV optimization + bundle splitting |
| US-5.2 60 FPS / reduced-motion | 01 | GPU transforms + `prefers-reduced-motion` |
| US-5.3 Mobile responsive/perf | 01 + 04 | Mobile perf + cross-device QA |
| US-5.4 WCAG 2.1 AA | 04 | Accessibility audit + fixes |
| ROADMAP 5.5 Deploy | 03 | Vercel production + domain |
| ROADMAP 5.6 Monitoring | 03 | Analytics + Speed Insights + Sentry |
| ROADMAP 5.7 Final QA | 04 | Cross-browser, security, UAT, launch |

### Success Criteria

| Criterion | Plan | Verification |
|-----------|------|--------------|
| Lighthouse ≥95 all categories | 01/04 | Production audit |
| Bundle <200KB gzipped | 02 | Analyzer output |
| Deployed on Vercel (HTTPS) | 03 | Live URL + auto-deploy |
| Analytics + Sentry active | 03 | Insights requests + test error captured |
| WCAG 2.1 AA | 04 | axe + manual keyboard/contrast |
| All UAT pass | 04 | REQUIREMENTS.md checklist |

## Execution Order

### Wave 1 (Parallel) — Days 1-3
1. Execute `05-01-PLAN.md` (Performance & CWV)
2. Execute `05-02-PLAN.md` (Bundle & code-splitting)

### Wave 2 — Days 4-5
3. Execute `05-03-PLAN.md` (Deploy + Analytics + Sentry) — needs Vercel + Sentry accounts

### Wave 3 — Days 6-7
4. Execute `05-04-PLAN.md` (Accessibility, Final QA & Launch) — against the live deployment

> **Manual steps:** Plans 03 (deploy) and 04 (cross-browser, screen reader, device QA) require
> external accounts and human verification. Plans 01 and 02 are autonomous.

## After Launch

Run `/gsd-complete-milestone` to archive the v1.0.0 milestone once the live URL + UAT are confirmed.

## Command Reference

```bash
# Execute all Phase 5 plans in sequence
npm run gsd -- execute-phase 05

# Execute a specific plan
npm run gsd -- execute-plan 05-01

# Analyze the bundle
npm run analyze
```
