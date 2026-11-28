# Phase 4: Contact & Integration — Document Index

**Phase:** 04-contact-integration  
**Duration:** 7 days (Nov 25 - Dec 02)  
**Status:** 📋 Ready for Execution  

---

## Master Plan

- **[PHASE-4-PLAN.md](./PHASE-4-PLAN.md)** — Complete phase overview, 4-plan breakdown, decisions, risk register, success criteria

## Individual Plans (Execution Files)

| Plan | Feature | Duration | Wave | Depends On | Status |
|------|---------|----------|------|-----------|--------|
| **[04-01-PLAN.md](./04-01-PLAN.md)** | Contact Form + Formspree | 2-3h | 1 | — | 📋 Ready |
| **[04-02-PLAN.md](./04-02-PLAN.md)** | Social Links & Footer | 1-2h | 1 | — | 📋 Ready |
| **[04-03-PLAN.md](./04-03-PLAN.md)** | SEO & Metadata | 2-3h | 1 | — | 📋 Ready |
| **[04-04-PLAN.md](./04-04-PLAN.md)** | Integration & QA | 1-2h | 2 | 01, 02, 03 | 📋 Ready |

## Execution Summaries (Generated After Completion)

- **04-01-SUMMARY.md** — Contact form completion
- **04-02-SUMMARY.md** — Footer completion
- **04-03-SUMMARY.md** — SEO/metadata completion
- **04-04-SUMMARY.md** — Integration + end-to-end verification

## Quick Reference

### File Structure

```
src/
├── lib/
│   ├── data/
│   │   └── social.ts                 # Social links data (Plan 02)
│   ├── validation/
│   │   └── contact.ts                # Form validation (Plan 01)
│   └── seo/
│       └── jsonLd.ts                 # Person schema (Plan 03)
├── components/
│   ├── sections/contact/
│   │   └── ContactForm.tsx           # Contact form (Plan 01)
│   └── common/
│       └── Footer.tsx                # Footer + social (Plan 02)
└── app/
    ├── layout.tsx                    # metadata + JSON-LD + <Footer/> (Plan 03/04)
    ├── page.tsx                      # #contact section (Plan 04)
    ├── robots.ts                     # robots route (Plan 03)
    └── sitemap.ts                    # sitemap route (Plan 03)
public/
├── favicon.svg / favicon.ico         # Favicons (Plan 03)
└── og-image.png                      # 1200×630 preview (Plan 04)
.env.example                          # NEXT_PUBLIC_FORMSPREE_ID, NEXT_PUBLIC_SITE_URL
```

### Key Integration Points

- **src/app/page.tsx** — `#contact` section renders `<ContactForm />`
- **src/app/layout.tsx** — metadata export, JSON-LD, global `<Footer />`

### Requirement Traceability

| Requirement | Plan | What delivers it |
|-------------|------|------------------|
| US-4.1 Contact form | 01 (+ 04 verify) | Validated form + Formspree delivery |
| ROADMAP 4.4 Email notification | 01 | Formspree emails the owner on submit |
| US-4.2 Social & footer | 02 | Data-driven footer with neon icon links |
| US-4.3 SEO & metadata | 03 (+ 04 OG asset) | Metadata API, robots, sitemap, JSON-LD, favicon |

### Confirmed Decisions

| Decision | Choice |
|----------|--------|
| Form backend | Formspree.io (`@formspree/react`) |
| Spam protection | None this phase (deferred) |
| Email notification | Handled by Formspree |
| SEO | Next.js 14 Metadata API |

### Success Criteria

| Criterion | Plan | Verification |
|-----------|------|--------------|
| Form validates + submits | 01 | Inline errors; Formspree delivery; owner emailed |
| Footer links accessible | 02 | aria-labels, new-tab + noopener, neon hover |
| SEO metadata present | 03 | OG/Twitter/canonical in source; robots + sitemap resolve |
| Social preview renders | 04 | OG image 1200×630; LinkedIn/Twitter preview OK |
| Lighthouse SEO ≥95 | 03/04 | PageSpeed / Lighthouse audit |

## Execution Order

### Wave 1 (Parallel) — Days 1-4
Run all three; they touch different files:
1. Execute `04-01-PLAN.md` (Contact Form)
2. Execute `04-02-PLAN.md` (Footer)
3. Execute `04-03-PLAN.md` (SEO)

### Wave 2 (Sequential) — Days 5-7
4. Execute `04-04-PLAN.md` (Integration & QA) — depends on all of Wave 1

> **Note:** Plan 04 Task 4 is a manual verification step and needs a real Formspree form ID
> to confirm email delivery. Everything else is autonomous.

## Command Reference

```bash
# Execute all Phase 4 plans in sequence
npm run gsd -- execute-phase 04

# Execute a specific plan
npm run gsd -- execute-plan 04-01

# Check phase status
npm run gsd -- progress phase 04
```
