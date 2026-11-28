# Phase 4: Contact & Integration — Complete Plan

**Phase Goal:** Enable visitor contact and optimize the site for search engines and social sharing

**Target Completion:** 7 days (Nov 25 - Dec 02)

**Owner:** You

**Depends On:** Phase 1 complete (layout, theme, Lucide icons, color tokens)

---

## Overview

Phase 4 breaks down into **4 plans** across **2 execution waves**. The three feature plans
(contact form, footer, SEO) are independent and run in parallel; a final integration plan
wires them into the page and verifies end-to-end.

### Plan Breakdown

| Plan | Title | Wave | Duration | Depends On | Status |
|------|-------|------|----------|-----------|--------|
| **01** | Contact Form + Formspree | 1 | 2-3 hours | — | Ready |
| **02** | Social Links & Footer | 1 | 1-2 hours | — | Ready |
| **03** | SEO & Metadata | 1 | 2-3 hours | — | Ready |
| **04** | Integration & QA | 2 | 1-2 hours | 01, 02, 03 | Ready |

### Execution Waves

**Wave 1 (Days 1-4, Parallel):**
- ✅ **Plan 01**: ContactForm with validation, submit states, Formspree delivery
- ✅ **Plan 02**: Footer with social links (GitHub, LinkedIn, Twitter, Email), neon hover
- ✅ **Plan 03**: Metadata API, OG/Twitter tags, robots, sitemap, JSON-LD, favicon
- *No blocking dependencies; all three touch different files*

**Wave 2 (Days 5-7, Sequential):**
- ✅ **Plan 04**: Wire form + footer into the page, add OG image asset, verify submission,
  preview rendering, and run final a11y/responsive QA

---

## Key Implementation Decisions (user-confirmed)

These were confirmed interactively before planning. Change only with an explicit deviation note.

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Form delivery backend | **Formspree.io** | No server code; free tier; handles email delivery; fits "static/edge only" (PROJECT.md) |
| Formspree client | `@formspree/react` `useForm` hook | Official React integration; handles AJAX submit + state |
| Spam protection | **None this phase** | User-selected; honeypot/CAPTCHA deferred to backlog |
| Email notification | Handled by Formspree | Formspree emails the form owner on submit; no custom email code (4.4 satisfied) |
| Social links data | `src/lib/data/social.ts` | ROADMAP-locked; typed, reusable |
| SEO | Next.js 14 Metadata API | Native, type-safe, App Router standard (`metadata` export + `sitemap.ts`/`robots.ts`) |

**Note:** Because Formspree handles delivery and notification, ROADMAP item 4.4 (Email
Notification) requires no separate custom-email plan — it is satisfied by Plan 01.

---

## Phase 4 Success Criteria

### Functional Requirements
- ✅ Contact form validates (required fields + email format) and shows inline errors
- ✅ Submit shows loading state; success message appears; form clears on success
- ✅ Submission reaches Formspree and triggers an email to the owner
- ✅ Error state shows a retry affordance on failure
- ✅ Footer shows GitHub, LinkedIn, Twitter, Email links (new tab, aria-labels)
- ✅ SEO metadata present in page source (title, description, OG, Twitter, canonical)
- ✅ `robots.txt` and `sitemap.xml` are accessible
- ✅ JSON-LD Person schema present
- ✅ OG preview renders correctly on LinkedIn/Twitter
- ✅ No TypeScript errors or console warnings

### Performance / Quality
- ✅ Lighthouse ≥90 overall; SEO score ≥95
- ✅ No render-blocking from form/footer scripts
- ✅ Favicon + OG image served from `public/`

### Accessibility
- ✅ Form fields have associated `<label>`s; errors announced (`aria-describedby`, `aria-invalid`)
- ✅ Social icon links have `aria-label`s
- ✅ Submit button disabled/busy state communicated (`aria-busy`)

### Responsive Design
- ✅ Form + footer usable at 320px–1440px; no horizontal scroll
- ✅ Touch targets ≥44×44px

---

## Detailed Plan Summaries

### Plan 01: Contact Form + Formspree
**File:** `.planning/phases/04-contact-integration/04-01-PLAN.md`
**Requirement:** US-4.1 (+ ROADMAP 4.4 via Formspree)

**Key Deliverables:**
1. `ContactForm` component (Name, Email, Subject, Message)
2. Client-side validation (required + email format) with inline errors
3. `@formspree/react` `useForm` submit with loading / success / error states
4. Success message + form reset; error retry
5. `NEXT_PUBLIC_FORMSPREE_ID` env wiring (+ `.env.example`)

---

### Plan 02: Social Links & Footer
**File:** `.planning/phases/04-contact-integration/04-02-PLAN.md`
**Requirement:** US-4.2

**Key Deliverables:**
1. `src/lib/data/social.ts` typed social-link data
2. `Footer` component with Lucide icons + neon hover
3. Links open in new tab with `rel="noopener noreferrer"` + `aria-label`
4. Auto-updating copyright year
5. Responsive spacing, ≥44px touch targets

---

### Plan 03: SEO & Metadata
**File:** `.planning/phases/04-contact-integration/04-03-PLAN.md`
**Requirement:** US-4.3

**Key Deliverables:**
1. Root `metadata` export (title, description, OG, Twitter card, canonical, author)
2. `app/robots.ts` and `app/sitemap.ts` (Metadata API routes)
3. JSON-LD Person schema injected in layout
4. `public/favicon.ico` + `favicon.svg`
5. `metadataBase` + OG image reference

---

### Plan 04: Integration & QA
**File:** `.planning/phases/04-contact-integration/04-04-PLAN.md`
**Requirement:** US-4.1/4.2/4.3 (integration)

**Key Deliverables:**
1. Wire `ContactForm` into a `#contact` section and `Footer` into the layout/page
2. Add the 1200×630 OG image asset to `public/`
3. End-to-end verify: real submission → email received; OG preview; robots/sitemap reachable
4. Final a11y + responsive QA pass; Lighthouse SEO ≥95

---

## Component / File Architecture

```
src/
├── lib/
│   └── data/
│       └── social.ts                 # Social links data (Plan 02)
├── components/
│   ├── sections/
│   │   └── contact/
│   │       └── ContactForm.tsx       # Contact form (Plan 01)
│   └── common/
│       └── Footer.tsx                # Footer + social (Plan 02)
└── app/
    ├── layout.tsx                    # metadata export + JSON-LD + Footer (Plan 03/04)
    ├── page.tsx                      # renders #contact section (Plan 04)
    ├── robots.ts                     # robots route (Plan 03)
    └── sitemap.ts                    # sitemap route (Plan 03)
public/
├── favicon.ico, favicon.svg          # Favicons (Plan 03)
└── og-image.png                      # 1200×630 social preview (Plan 04)
.env.example                          # NEXT_PUBLIC_FORMSPREE_ID (Plan 01)
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Form submission fails silently | Medium | High | `useForm` error state + retry; disable submit while pending |
| Missing/incorrect Formspree ID | Medium | High | Read from `NEXT_PUBLIC_FORMSPREE_ID`; document in `.env.example`; guard UI if unset |
| OG image not fetching on social | Medium | Medium | Host 1200×630 in `public/`; set absolute URL via `metadataBase`; validate with LinkedIn Post Inspector |
| Spam (no protection this phase) | Medium | Low | Accepted by user; Formspree has built-in filtering; honeypot deferred to backlog |
| SEO regressions | Low | Medium | Verify metadata in page source; Lighthouse SEO ≥95 |
| Env var leakage | Low | Medium | Only `NEXT_PUBLIC_` form ID is public (not a secret); no secrets in client code |

---

## Commit Strategy

```
feat(04-01): add contact form with Formspree submission
feat(04-02): add footer with social links
feat(04-03): add SEO metadata, robots, sitemap, and JSON-LD
chore(04-04): integrate contact + footer, add OG image, verify end-to-end
```

---

## Deferred Ideas (not in Phase 4)

- **Spam protection (honeypot / Turnstile)** — user opted out this phase; backlog.
- **Custom edge-function email backend (Resend/SendGrid)** — considered; Formspree chosen. Revisit if outgrowing Formspree limits.
- **Visitor receipt email** — ROADMAP 4.4 optional; backlog.
- **Dynamic OG image generation (`@vercel/og`)** — static OG image for now; backlog.

---

## Next Phase Handoff

On completion, the site is contactable and fully discoverable/shareable. Phase 5 (Performance
& Deployment) then optimizes Lighthouse, audits the bundle, and ships to production — the SEO
groundwork here feeds the Phase 5 SEO ≥95 target.

**After execution:** generate `04-0N-SUMMARY.md` per plan, verify, then proceed to
`/gsd-plan-phase 5`.
