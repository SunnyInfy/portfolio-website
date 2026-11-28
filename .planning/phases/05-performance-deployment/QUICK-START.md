# Phase 5: Performance & Deployment — Quick Start

**TL;DR:** The launch phase — optimize to Lighthouse ≥95 / <200KB, deploy to Vercel, wire
Analytics + Speed Insights + Sentry, then run WCAG/QA/UAT and go live. 4 plans, 3 waves.

---

## 5-Minute Overview

Phase 5 takes the finished feature set (Phases 1-4) to production:

1. **Performance (Plan 01)** — Baseline Lighthouse, then fix fonts (`next/font`), images,
   render-blocking, and CLS, and honor `prefers-reduced-motion`. Record before/after in
   `PERFORMANCE-AUDIT.md`.

2. **Bundle (Plan 02)** — `@next/bundle-analyzer`, tree-shake Lucide (named imports),
   lazy-load heavy widgets (canvas/DAG) with `next/dynamic`, and confirm <200KB first-load JS
   in `BUNDLE-REPORT.md`.

3. **Deploy + Monitor (Plan 03)** — Ship to Vercel (auto-deploy on `main`), add
   `@vercel/analytics` + `@vercel/speed-insights`, and install Sentry via its wizard (Replay
   off, low trace sampling). Document in `DEPLOYMENT.md`.

4. **A11y + QA + Launch (Plan 04)** — WCAG 2.1 AA audit, cross-browser + device QA, security
   pass, and the UAT checklist. Final Lighthouse ≥95, confirm the live URL, sign off in
   `QA-CHECKLIST.md`.

---

## Execution Paths

### Recommended
`05-01` + `05-02` in parallel (Wave 1) → `05-03` (Wave 2) → `05-04` (Wave 3).

Plans 01/02 are autonomous. Plans 03/04 need external accounts (Vercel, Sentry) and manual
verification (deploy, cross-browser, screen reader).

---

## Confirmed Decisions

| Question | Answer |
|----------|--------|
| Hosting? | **Vercel** |
| Analytics? | **Vercel Web Analytics** + **Speed Insights** |
| Error tracking? | **Sentry** (`@sentry/nextjs`, Replay off, `tracesSampleRate` low) |
| Research? | Done — Sentry + Vercel Analytics docs |

---

## Setup Prerequisites (Plan 03)

```bash
# Accounts needed: Vercel + Sentry
npx @sentry/wizard@latest -i nextjs     # scaffolds Sentry config
npm i @vercel/analytics @vercel/speed-insights

# Vercel env vars (dashboard): NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_FORMSPREE_ID,
#                              SENTRY_AUTH_TOKEN, SENTRY_DSN
# Enable "Web Analytics" + "Speed Insights" in the Vercel dashboard.
```

---

## Per-Plan Checklists

### ✅ Plan 01 — Performance
- [ ] Baseline Lighthouse recorded
- [ ] Fonts via `next/font` (no external font links)
- [ ] All images `next/image` with dimensions/`sizes`; CLS <0.05
- [ ] No render-blocking scripts
- [ ] `prefers-reduced-motion` honored (hook + CSS fallback)
- [ ] After-metrics recorded; Performance trending ≥95

### ✅ Plan 02 — Bundle
- [ ] `@next/bundle-analyzer` behind `ANALYZE` flag; `npm run analyze` works
- [ ] Named Lucide imports only (no `import * as`)
- [ ] Canvas/DAG lazy via `next/dynamic` + loading fallback
- [ ] First-load JS <200KB gzipped (analyzer-confirmed)
- [ ] `BUNDLE-REPORT.md` before/after

### ✅ Plan 03 — Deploy + Monitor
- [ ] `<Analytics/>` + `<SpeedInsights/>` in layout; enabled in dashboard
- [ ] Sentry client/server/edge + `onRequestError` + `global-error.tsx`
- [ ] Replay removed; `tracesSampleRate` low; `withSentryConfig` composed with analyzer
- [ ] Live HTTPS URL; auto-deploy on `main`; PR previews
- [ ] Test error captured in Sentry with source maps; `DEPLOYMENT.md` written

### ✅ Plan 04 — A11y + QA + Launch
- [ ] WCAG 2.1 AA (keyboard, focus, contrast, alt, labels); Lighthouse A11y ≥95
- [ ] Cross-browser (Chrome/Safari/Firefox/Edge) + mobile pass
- [ ] Security: no console errors, safe links, no client secrets
- [ ] All UAT items pass; Lighthouse ≥95 all categories
- [ ] Live URL confirmed; sign-off in `QA-CHECKLIST.md`

---

## Common Pitfalls & Prevention

| Pitfall | Prevention |
|---------|-----------|
| Sentry bloats the bundle | Disable Session Replay; low trace sampling; measure first-load JS |
| `SENTRY_AUTH_TOKEN` leaks | Vercel/CI env only; `.env.sentry-build-plugin` gitignored |
| Config wrappers conflict | Compose `withSentryConfig(withBundleAnalyzer(nextConfig))` |
| Heavy widgets hurt TTI | `next/dynamic` with `ssr:false`; load in-view/on-interaction |
| Custom analytics events don't work | Free tier = page views only; `track()` needs Pro (deferred) |
| Font swap causes CLS | `next/font` with proper fallback metrics |
| Reduced-motion ignored | Gate Framer animations on `useReducedMotion()` + CSS media query |
| Passing a11y on score alone | Always add manual keyboard + contrast + screen-reader checks |

---

## Launch Checklist (Plan 04)

- [ ] Lighthouse ≥95 (Performance, Accessibility, Best Practices, SEO) on production
- [ ] Bundle <200KB gzipped; FCP <800ms, TTI <1.5s, CLS <0.05
- [ ] WCAG 2.1 AA verified (automated + manual)
- [ ] Chrome / Safari / Firefox / Edge + iOS/Android all pass
- [ ] Contact form submits in production; analytics + Sentry receiving data
- [ ] No console errors; external links safe; no client secrets
- [ ] All REQUIREMENTS.md UAT items pass
- [ ] Live production URL confirmed → then `/gsd-complete-milestone`
