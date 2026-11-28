# Phase 4: Contact & Integration — Quick Start

**TL;DR:** Make the site contactable and shareable — a Formspree-backed contact form, a social
footer, and full SEO/metadata. 4 plans, 2 waves, ~6-10 hours.

---

## 5-Minute Overview

Phase 4 adds the "reach me + find me" layer to the portfolio:

1. **Contact Form (Plan 01)** — `ContactForm` with Name/Email/Subject/Message, client-side
   validation, and `@formspree/react` delivery. Formspree emails you on submit, so there's no
   server code and ROADMAP's "email notification" item is covered for free.

2. **Footer (Plan 02)** — Data-driven `Footer` (`src/lib/data/social.ts`) with GitHub,
   LinkedIn, Twitter, and Email links as Lucide icons with neon hover and accessible labels.

3. **SEO (Plan 03)** — Next.js 14 Metadata API: OG + Twitter cards, canonical, `robots.ts`,
   `sitemap.ts`, a JSON-LD Person schema, and a favicon.

4. **Integration & QA (Plan 04)** — Wire the form + footer into the page/layout, add the
   1200×630 OG image, and verify end-to-end (real submission → email, previews, crawler files,
   Lighthouse SEO ≥95).

---

## Execution Paths

### Parallel (recommended)
`04-01`, `04-02`, `04-03` all run in Wave 1 (different files, no shared state), then `04-04`
integrates and verifies.

### Sequential
`04-01` → `04-02` → `04-03` → `04-04`. Simple and safe.

---

## Confirmed Decisions

| Question | Answer |
|----------|--------|
| Form delivery backend? | **Formspree.io** (`@formspree/react` `useForm`) |
| Spam protection? | **None this phase** (honeypot/CAPTCHA deferred) |
| Email notification? | Handled by **Formspree** (emails owner on submit) |
| SEO approach? | **Next.js 14 Metadata API** (`metadata` export + `robots.ts`/`sitemap.ts`) |

---

## Setup Prerequisite

Create a Formspree form and set its ID before verifying delivery:

```bash
# .env.local (not committed)
NEXT_PUBLIC_FORMSPREE_ID=xxxxxxx     # the part after /f/ in your Formspree endpoint
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

The form ID is public/non-secret by design (it's embedded client-side). Everything except the
live email-delivery check can proceed without it.

---

## Per-Plan Checklists

### ✅ Plan 01 — Contact Form
- [ ] `validateContact` + `isValidEmail` helpers
- [ ] 4 labeled fields with inline errors + `aria-invalid`/`aria-describedby`
- [ ] `@formspree/react` `useForm` submit; loading/success/error states
- [ ] Form clears on success; retry on error; invalid submit blocked locally
- [ ] `NEXT_PUBLIC_FORMSPREE_ID` documented in `.env.example`

### ✅ Plan 02 — Footer
- [ ] `src/lib/data/social.ts` typed links (GitHub, LinkedIn, Twitter, Email)
- [ ] `Footer` with Lucide icons + neon hover
- [ ] External links new-tab + `rel="noopener noreferrer"`; `aria-label`s
- [ ] Dynamic copyright year; ≥44px touch targets

### ✅ Plan 03 — SEO
- [ ] Root `metadata` export (title, description, OG, Twitter, canonical, icons)
- [ ] `metadataBase` from `NEXT_PUBLIC_SITE_URL`
- [ ] `robots.ts` + `sitemap.ts` routes
- [ ] JSON-LD Person schema injected
- [ ] `favicon.svg` + `favicon.ico`

### ✅ Plan 04 — Integration & QA
- [ ] `#contact` section renders the form; navbar anchor works
- [ ] `<Footer />` mounted site-wide in layout
- [ ] `public/og-image.png` at 1200×630, referenced by metadata
- [ ] Real submission → owner email; robots/sitemap reachable; OG preview renders
- [ ] Lighthouse SEO ≥95, overall ≥90; a11y + responsive pass

---

## Common Pitfalls & Prevention

| Pitfall | Prevention |
|---------|-----------|
| Form submits even when invalid | Run `validateContact` before calling Formspree |
| OG image doesn't show on social | Exactly 1200×630 in `public/`; set `metadataBase`; validate with LinkedIn inspector |
| Icon-only links fail a11y | `aria-label` on every social anchor |
| Reverse tabnabbing | `rel="noopener noreferrer"` on all `target="_blank"` |
| Hardcoded localhost in OG tags | Use `metadataBase` + `NEXT_PUBLIC_SITE_URL` |
| JSON-LD injection worry | Only first-party static data via `JSON.stringify`; no user input |
| Missing Formspree ID breaks form | Guard UI when unset; document in `.env.example` |
| Spam after launch | Accepted this phase; Formspree filters; honeypot is a backlog item |

---

## Testing Checklist (Plan 04)

- [ ] Submit valid form → success UI + owner email received
- [ ] Submit invalid form → blocked with inline errors (no Formspree call)
- [ ] `/robots.txt` and `/sitemap.xml` load
- [ ] OG/Twitter preview renders (inspector or meta tags)
- [ ] Lighthouse SEO ≥95, overall ≥90, no console errors
- [ ] 320px–1440px no horizontal scroll; keyboard-navigable; touch targets ≥44px
