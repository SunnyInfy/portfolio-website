# Phase 1: Foundation & UI Skeleton — Complete Plan

**Phase Goal:** Establish project structure, dark theme, and navigable UI skeleton

**Target Completion:** 2-3 days (depending on Vercel setup time)

## Overview

Phase 1 breaks down into 4 sequential plans across 3 execution waves:

### Plan Breakdown

| Plan | Title | Wave | Duration | Depends On | Status |
|------|-------|------|----------|-----------|--------|
| **01** | Project Init & Theme System | 1 | 1-2 hours | — | Ready |
| **02** | Layout & Navbar | 2 | 1-2 hours | 01 | Ready |
| **03** | Hero & Page Structure | 2 | 1-2 hours | 01 | Ready |
| **04** | Deployment & Performance | 3 | 2-3 hours | 01, 02, 03 | Ready |

### Execution Waves

**Wave 1 (Day 1, Start):**
- ✅ **Plan 01**: Project initialization, TypeScript setup, Tailwind dark mode, theme context

**Wave 2 (Day 1, After Plan 01):**
- ✅ **Plan 02**: Responsive navbar with hamburger menu (parallel to Plan 03)
- ✅ **Plan 03**: Hero section animations, page structure, sections (parallel to Plan 02)

**Wave 3 (Day 2, After Waves 1-2):**
- ✅ **Plan 04**: Vercel deployment, performance optimization, Lighthouse audit

---

## Phase 1 Success Criteria

### Functional Requirements
- ✅ Next.js 14 App Router initialized with TypeScript strict mode
- ✅ Dark theme (#07090e) applied as default with neon accents (cyan/magenta/lime)
- ✅ Sticky responsive navbar with mobile hamburger menu
- ✅ Animated hero section with headline, tagline, CTA buttons
- ✅ Page structure: About, Skills, Contact sections
- ✅ Smooth scroll navigation between sections
- ✅ All animations run at 60fps, zero layout shift

### Performance Targets
- ✅ Lighthouse ≥90 (mobile + desktop)
- ✅ Time to Interactive (TTI) <1.5s on 4G
- ✅ Core Web Vitals pass (LCP <2.5s, CLS <0.1)
- ✅ Bundle size <200KB gzipped

### Responsive Design
- ✅ Mobile (320px): hamburger menu, full width
- ✅ Tablet (768px): transition point, hamburger → full navbar
- ✅ Desktop (1440px): full layout visible
- ✅ Zero horizontal scrolling on any breakpoint

### Deployment
- ✅ Live production site on Vercel
- ✅ GitHub repository connected with CI/CD
- ✅ Environment variables configured
- ✅ Preview deployments working

---

## Detailed Plan Summaries

### Plan 01: Project Init & Theme System
**File:** `.planning/phases/01-foundation/01-01-PLAN.md`

**Objectives:**
1. Initialize Next.js 14 project with TypeScript and dependencies
2. Configure Tailwind CSS v4 with dark mode and neon color tokens
3. Create theme context provider and app layout wrapper

**Tasks:**
1. Initialize Next.js 14, install framer-motion, lucide-react, clsx
2. Configure tailwind.config.ts with custom colors (dark-bg, neon accents)
3. Create lib/theme.ts (React Context), lib/colors.ts (color tokens)
4. Update app/layout.tsx with ThemeProvider wrapper
5. Apply dark mode globally in app/globals.css

**Deliverables:**
- Production-ready Next.js app with dark theme
- Color tokens exported and centralized
- TypeScript strict mode passing
- Theme preference saved to localStorage

**Verification:**
- `npm run build` completes without errors
- Localhost shows dark background (#07090e)
- TypeScript: `npx tsc --noEmit` passes
- Theme persists on page refresh

---

### Plan 02: Layout & Navbar
**File:** `.planning/phases/01-foundation/01-02-PLAN.md`

**Objectives:**
1. Build responsive sticky navbar with desktop layout
2. Implement mobile hamburger menu with Framer Motion animations
3. Integrate navbar into app layout

**Tasks:**
1. Create app/components/Navbar.tsx (desktop layout, responsive)
2. Create app/components/MobileMenu.tsx with Framer Motion animations
3. Add animation presets to lib/animations.ts
4. Integrate navbar into app/layout.tsx

**Deliverables:**
- Sticky responsive navbar
- Mobile hamburger menu with smooth animations
- Reusable Framer Motion animation library
- No horizontal scrolling on any viewport

**Verification:**
- Navbar sticky and visible on scroll
- Desktop: full navbar visible
- Mobile (767px): hamburger visible, links hidden
- Hamburger rotates 45° smoothly
- Menu slides in from left
- 60fps animation performance

---

### Plan 03: Hero & Page Structure
**File:** `.planning/phases/01-foundation/01-03-PLAN.md`

**Objectives:**
1. Create animated hero section with Framer Motion
2. Build About, Skills, Contact section components
3. Integrate sections into main page with smooth scroll navigation

**Tasks:**
1. Create app/components/Hero.tsx (staggered animations)
2. Create app/components/About.tsx, Skills.tsx, Contact.tsx
3. Add hero animation presets to lib/animations.ts
4. Update app/page.tsx with section layout
5. Enable smooth scroll navigation in globals.css

**Deliverables:**
- Animated hero section (headline, tagline, CTAs)
- Fully structured page with About, Skills, Contact sections
- Smooth scroll navigation with anchor links
- All sections styled with dark theme and neon accents

**Verification:**
- Hero animates on page load (fade-in + slide-up)
- Navbar links navigate to sections smoothly
- All sections visible and properly spaced
- No horizontal scrolling
- 60fps animations, zero layout shift

---

### Plan 04: Deployment & Performance
**File:** `.planning/phases/01-foundation/01-04-PLAN.md`

**Objectives:**
1. Configure Next.js and Vercel for production deployment
2. Optimize bundle size and performance metrics
3. Deploy to Vercel and run Lighthouse audit
4. Document deployment setup

**Tasks:**
1. Create vercel.json and optimize next.config.js
2. Perform bundle size audit and optimization
3. Deploy to Vercel (human checkpoint: verify Lighthouse ≥90)
4. Create DEPLOYMENT.md documentation

**Deliverables:**
- Live production site on Vercel
- Lighthouse ≥90 (mobile + desktop)
- Core Web Vitals passing
- Deployment documentation
- Preview deployments working

**Verification:**
- Production URL accessible
- Lighthouse scores ≥90 (Performance, Accessibility, Best Practices, SEO)
- Core Web Vitals pass (LCP <2.5s, CLS <0.1)
- TTI <1.5s on 4G
- Mobile responsive design verified
- No console errors

---

## File Structure After Phase 1

```
portfolio-website/
├── .env.example              # Environment variables template
├── .env.local               # Local environment (not committed)
├── .gitignore               # Git ignore rules
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript strict mode config
├── tailwind.config.ts       # Tailwind dark mode and colors
├── next.config.js           # Next.js production settings
├── vercel.json              # Vercel deployment config
├── DEPLOYMENT.md            # Deployment documentation
│
├── app/
│   ├── layout.tsx           # Root layout with ThemeProvider
│   ├── page.tsx             # Main page with all sections
│   ├── globals.css          # Global styles (dark mode, smooth scroll)
│   │
│   └── components/
│       ├── Navbar.tsx       # Sticky responsive navbar
│       ├── MobileMenu.tsx   # Mobile hamburger menu
│       ├── Hero.tsx         # Animated hero section
│       ├── About.tsx        # About section
│       ├── Skills.tsx       # Skills grid
│       └── Contact.tsx      # Contact footer
│
├── lib/
│   ├── theme.ts             # React Context for theme
│   ├── colors.ts            # Color tokens (exported)
│   └── animations.ts        # Framer Motion presets
│
└── public/
    └── (empty for Phase 1)
```

---

## Key Decisions & Constraints

### Technology Stack
- **Framework:** Next.js 14 App Router (not Pages Router)
- **Language:** TypeScript 5.x strict mode (required)
- **Styling:** Tailwind CSS v4 (not v3)
- **Animations:** Framer Motion (required for 60fps)
- **Icons:** Lucide React
- **Deployment:** Vercel (Next.js native)

### Performance Constraints
- Lighthouse: ≥90 (all categories)
- TTI: <1.5s on 4G network
- CLS: <0.1 (zero layout shift)
- Bundle size: <200KB gzipped
- Animations: 60fps (no jank)

### Design Constraints
- **Dark theme:** #07090e (primary), #e0e0e0 (text), #888888 (secondary)
- **Neon accents:** Cyan (#00d9ff), Magenta (#ff00ff), Lime (#00ff00)
- **Responsive:** 320px to 1440px (zero horizontal scrolling)
- **Breakpoint:** md: (768px) for desktop/mobile transition
- **Navbar height:** 64px (desktop), flexible (mobile)
- **WCAG AA compliance:** Contrast ratios verified

### Build & Deployment
- **Environment:** Vercel (auto-scaling, preview deployments)
- **CI/CD:** GitHub Actions (integrated with Vercel)
- **Build command:** `npm run build`
- **Environment variables:** Vercel Dashboard, not committed
- **Secrets:** Never in .env.example or code

---

## Execution Checklist

### Before Starting Phase 1
- [ ] Decide on portfolio name/domain
- [ ] Prepare Vercel account (free tier sufficient)
- [ ] Ensure GitHub repository created
- [ ] Have Node.js 18+ installed locally
- [ ] Choose navigation link structure (Home, About, Projects, Contact, etc.)

### Wave 1 (Plan 01)
- [ ] Read 01-01-PLAN.md thoroughly
- [ ] Execute all 3 tasks in Plan 01
- [ ] Verify: `npm run dev` works, dark theme visible
- [ ] Verify: TypeScript strict mode builds without errors

### Wave 2 (Plans 02 & 03 in Parallel)
- [ ] Execute Plan 02 (Navbar) tasks
- [ ] Execute Plan 03 (Hero & Sections) tasks in parallel
- [ ] Verify: Navbar sticky and responsive
- [ ] Verify: Hero animates smoothly
- [ ] Verify: Smooth scroll navigation works

### Wave 3 (Plan 04)
- [ ] Execute Plan 04 deployment tasks
- [ ] Connect GitHub to Vercel
- [ ] Deploy production site
- [ ] Run Lighthouse audit (target ≥90)
- [ ] Verify Core Web Vitals pass
- [ ] Document any issues and fixes

### Post-Phase 1
- [ ] Create 01-01-SUMMARY.md, 01-02-SUMMARY.md, 01-03-SUMMARY.md, 01-04-SUMMARY.md
- [ ] Git commit: `docs(phase-1): phase completion summary`
- [ ] Note production URL for team
- [ ] Prepare Phase 2 kickoff (Portfolio Projects & Content)

---

## Common Issues & Solutions

### Issue: TypeScript errors after setup
**Solution:** Verify tsconfig.json has strict mode enabled. Run `npx tsc --noEmit` to identify errors. Most likely causes: missing type definitions or implicit 'any' types.

### Issue: Dark theme not applying
**Solution:** Check that app/layout.tsx wraps children with ThemeProvider. Verify app/globals.css has `@layer base { @apply dark; }`. Ensure HTML root has 'dark' class in browser DevTools.

### Issue: Hamburger menu not working on mobile
**Solution:** Verify MobileMenu component has 'use client' directive. Check that Navbar.tsx imports and renders MobileMenu correctly. Test in DevTools mobile view (Ctrl+Shift+M).

### Issue: Lighthouse scores <90
**Solution:** Common issues: large images, unused CSS, excessive JavaScript. Run `npm run build` and check output. Use Chrome DevTools Network tab to identify slow-loading assets. Ensure Tailwind CSS is properly tree-shaking unused styles.

### Issue: Vercel deployment fails
**Solution:** Check Node.js version (18+). Verify `npm run build` works locally first. Check .env variables in Vercel Dashboard match production needs. Review Vercel build logs for specific errors.

---

## Quick Reference: Commands

```bash
# Development
npm run dev              # Start dev server (localhost:3000)
npm run build           # Build for production
npm run start           # Start production server locally

# Verification
npx tsc --noEmit        # Check TypeScript compilation
npm run build           # Check production build

# Deployment
# Manual: Go to https://vercel.com/new → Import GitHub repo
# Automatic: Merge to main branch → Vercel deploys automatically
```

---

## Next Steps After Phase 1

Once Phase 1 is complete:

1. **Phase 2: Portfolio Projects & Content**
   - Add project showcase section
   - Build project cards with images
   - Create project detail pages
   - Add filtering/sorting

2. **Phase 3: Blog & Case Studies**
   - Set up blog with MDX
   - Create case study template
   - Add blog listing and search

3. **Phase 4: Advanced Features**
   - Dark mode toggle UI
   - Contact form
   - Analytics integration
   - SEO optimization

---

## Resources

- **Next.js 14 Docs:** https://nextjs.org/docs
- **Tailwind CSS v4 Docs:** https://tailwindcss.com/docs
- **Framer Motion Docs:** https://www.framer.com/motion/
- **Vercel Docs:** https://vercel.com/docs
- **Lighthouse Audit Guide:** https://web.dev/lighthouse/

---

## Summary

**Phase 1** establishes a solid foundation with:
- ✅ Modern tech stack (Next.js 14, TypeScript, Tailwind v4)
- ✅ Beautiful dark theme with neon accents
- ✅ Responsive design across all devices
- ✅ Smooth animations at 60fps
- ✅ Production-ready deployment on Vercel
- ✅ High performance metrics (Lighthouse ≥90)

**Total estimated time:** 2-3 days (includes Vercel setup and Lighthouse verification)

**Ready to execute?** Start with Plan 01: `01-01-PLAN.md`
