# Developer Portfolio Website - ROADMAP.md

**Version:** 1.0.0  
**Status:** Ready for Phase 1  
**Timeline:** 2026-11-04 to 2026-12-09 (5 weeks, 5 phases)

---

## Phase Breakdown Overview

```
Phase 1: Foundation & Core Layout       [Nov 04 - Nov 11]  (7 days)
├─ Project init & theme setup
├─ Dark mode configuration (Tailwind)
├─ Navbar (desktop + mobile)
├─ Hero section with animations
└─ Deploy skeleton to Vercel

Phase 2: Interactive Widgets            [Nov 11 - Nov 18]  (7 days)
├─ Floating terminal widget
├─ Generative canvas visualizer
├─ Pipeline DAG visualization
└─ Performance stats dashboard

Phase 3: Project Showcase               [Nov 18 - Nov 25]  (7 days)
├─ Projects data structure
├─ Project grid (3-col responsive)
├─ Tech stack filtering
└─ Project detail modal

Phase 4: Contact & Integration          [Nov 25 - Dec 02]  (7 days)
├─ Contact form + validation
├─ Social links footer
├─ SEO/OG metadata
└─ Form submission backend

Phase 5: Performance & Deployment       [Dec 02 - Dec 09]  (7 days)
├─ Lighthouse optimization
├─ Bundle audit & tree-shaking
├─ Mobile performance testing
├─ Production deployment
└─ Monitoring setup
```

---

## **PHASE 1: Foundation & Core Layout**

**Goal:** Establish project structure, dark theme, and navigate-able UI skeleton  
**Duration:** 7 days  
**Owner:** You  
**Status:** Ready to Plan

### Scope

#### 1.1 Project Initialization
- [ ] Create Next.js App Router project (or Vite + React)
- [ ] Configure TypeScript (strict mode)
- [ ] Install Tailwind CSS v4
- [ ] Install Framer Motion, Lucide React
- [ ] Configure ESLint, Prettier
- [ ] Create project directory structure (`src/app`, `src/components`, `src/lib`, etc.)
- [ ] Git repo initialized with .gitignore

#### 1.2 Theme System & Dark Mode
- [ ] Create Tailwind config with custom color tokens
  - Base: `#07090e`, Surface: `#0f1418`, Accents: Cyan, Magenta, Lime
  - Extended color palette for neon effects
- [ ] Define CSS variables in `globals.css`
- [ ] Create `ThemeProvider` component (optional if Tailwind-only)
- [ ] Verify contrast ratios (WCAG AA ≥4.5:1)
- [ ] Test on browser dark/light mode detection (prefer-color-scheme)

#### 1.3 Core Layout & Navbar
- [ ] Create root layout (`app/layout.tsx`)
  - Fonts: Inter/Geist Sans + JetBrains Mono/Geist Mono
  - Apply global Tailwind styles
  - Metadata (title, description, OG)
- [ ] Create responsive Navbar component
  - Desktop: logo + horizontal nav links
  - Mobile: hamburger menu with slide-out drawer
  - Active link highlighting
  - Sticky on scroll
- [ ] Create Footer component with social links (placeholder)
- [ ] Page structure: Navbar → Main Content → Footer

#### 1.4 Hero Section
- [ ] Design hero layout (full viewport height, centered or asymmetric)
- [ ] Implement headline + tagline text
- [ ] Add CTA buttons: "Explore" (scroll to projects), "Contact" (scroll to form)
- [ ] Framer Motion animations:
  - Text fade-in + slide-up on mount
  - Button hover scale + neon glow
  - Optional: background particles or gradient shift
- [ ] Mobile optimization: stack vertically, adjust font sizes
- [ ] Ensure hero fits viewport without scroll on mobile

#### 1.5 Page Structure (Placeholder Sections)
- [ ] About section (minimal, placeholder)
- [ ] Skills section (grid of tech badges, placeholder)
- [ ] Contact section footer (form placeholder)
- [ ] Smooth scroll anchors: Navbar links → sections

#### 1.6 Deployment Pipeline
- [ ] Connect GitHub repo to Vercel
- [ ] Configure Vercel environment variables
- [ ] Deploy skeleton to Vercel preview
- [ ] Custom domain (optional for Phase 1)
- [ ] Verify build succeeds, no errors

### Acceptance Criteria
- [ ] Dark theme applied everywhere (no white backgrounds)
- [ ] Navbar responsive and sticky
- [ ] Hero section animates smoothly on page load
- [ ] Mobile responsive: 320px to 1440px without horizontal scroll
- [ ] No console errors or TypeScript warnings
- [ ] Vercel deployment successful with auto-preview URLs
- [ ] Lighthouse score ≥90 (preliminary)
- [ ] Load time < 2s on 4G

### Deliverables
- [ ] Next.js project with App Router
- [ ] GitHub repo with clean commit history
- [ ] `.planning/PHASE-1-PLAN.md` detailed task breakdown
- [ ] `.planning/PHASE-1-LOG.md` execution log with timestamps
- [ ] Vercel preview URL for QA
- [ ] Jira/GitHub Issues with tasks (optional)

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Font loading delay | Use next/font, preload in layout |
| Mobile hamburger UX janky | Use Radix UI Dialog or Framer AnimatePresence |
| Vercel cold-start | Enable ISR, static generation where possible |

---

## **PHASE 2: Interactive Widgets**

**Goal:** Implement "wow factor" interactive components  
**Duration:** 7 days  
**Depends On:** Phase 1 complete  
**Status:** Blocked until Phase 1

### Scope

#### 2.1 Floating Terminal Widget
- [ ] Create Terminal component (Framer Motion)
  - Position: bottom-right (desktop), full-width (mobile)
  - Draggable window (desktop only)
- [ ] Command system:
  - Parse user input: `about`, `skills`, `projects`, `contact`, `clear`, `help`
  - Return formatted text responses (ASCII art for `about`, tree for `skills`)
  - Command palette: `/` prefix for autocomplete
  - History: Arrow Up/Down to navigate
- [ ] Terminal styling: dark background, monospace font, neon cursor
- [ ] Animations: fade-in output, smooth text reveal
- [ ] State: persist terminal history in sessionStorage
- [ ] Mobile: disable drag, show close button
- [ ] Accessibility: screen reader friendly, keyboard input

#### 2.2 Generative Canvas Visualizer
- [ ] Select algorithm: Lorentz Attractor or Perlin noise flow field
- [ ] Create Canvas component with `useAnimationFrame` hook
  - Continuous animation at 60 FPS
  - Responsive canvas size (resize listener)
  - Optimized rendering (request animation frame)
- [ ] Visual design:
  - Neon accent colors (cyan, magenta, lime)
  - Dark background (`#07090e`)
  - Particle trails or flow lines
  - Optional mouse interaction (influence flow)
- [ ] Performance:
  - Mobile: simplified version (lower resolution or disabled)
  - Desktop: full detail
  - Monitor FPS, warn if <50 FPS
- [ ] Testing: capture screenshot, verify visual quality

#### 2.3 Pipeline DAG Visualization
- [ ] Design node graph: Data → Preprocessing → Model → Inference → Output
- [ ] Create with React Flow or custom SVG + Framer Motion
  - Clickable nodes (expand details)
  - Animated data flow (particles moving through edges)
  - Responsive layout (reflow on resize)
- [ ] Styling: neon nodes, flowing particle effects
- [ ] Mobile: simplified layout (vertical stack or collapsible)
- [ ] Accessibility: keyboard navigation between nodes

#### 2.4 Performance Stats Dashboard (Bento Grid)
- [ ] Design bento layout: varied card sizes
  - Cards: Lighthouse Score, TTI, FCP, Memory, Uptime, CLS
  - Use Lucide icons for visual interest
- [ ] Data: hardcoded or simulated via Web Vitals API
  - Update at 5s intervals
  - Color-coded: green (good), yellow (fair), red (needs work)
- [ ] Responsive: desktop grid, mobile single/2-column
- [ ] Animations: cards fade-in, numbers count-up on load

### Acceptance Criteria
- [ ] Terminal responds to all commands with formatted output
- [ ] Canvas animates at 60 FPS (DevTools confirm)
- [ ] Pipeline DAG renders correctly and animates
- [ ] Performance stats update and color-code correctly
- [ ] Mobile: all widgets functional and performant
- [ ] No janky animations or dropped frames
- [ ] Widgets don't interfere with main page scrolling

### Deliverables
- [ ] Four working widget components
- [ ] `.planning/PHASE-2-PLAN.md` with task breakdown
- [ ] `.planning/PHASE-2-LOG.md` with completion notes
- [ ] Framer Motion animation patterns documented
- [ ] Performance report: FPS metrics on target devices

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Canvas perf overhead | Profile with DevTools, simplify algorithm, use OffscreenCanvas |
| DAG lib bloat | Build custom SVG solution, avoid D3 if possible |
| Mobile memory pressure | Detect low-end device, reduce particles/complexity |

---

## **PHASE 3: Project Showcase**

**Goal:** Showcase developer's project portfolio with filters and details  
**Duration:** 7 days  
**Depends On:** Phase 1 complete  
**Status:** Blocked until Phase 1

### Scope

#### 3.1 Projects Data Model
- [ ] Define `Project` TypeScript interface (in `src/lib/types`)
  - id, title, description, longDescription, technologies, imageUrl, liveUrl, githubUrl, role, timeline, featured
- [ ] Create `src/lib/data/projects.ts` with 6-8 sample projects
  - Include diverse tech stacks (React, Next.js, AI/ML, DevOps, etc.)
  - Add images (use unsplash or placeholder service)
  - Include both featured and regular projects

#### 3.2 Project Grid Component
- [ ] Create ProjectGrid component
  - 3-column layout (desktop), 2-column (tablet), 1-column (mobile)
  - Card layout: image, title, description, tech tags
  - Hover effects: scale, shadow, gradient overlay
  - Lazy-load images with Next.js `Image` component
- [ ] Responsive image handling (srcset, sizes attribute)

#### 3.3 Tech Stack Filtering
- [ ] Extract unique tech from projects
- [ ] Create FilterButtons component
  - Buttons for each tech: "React", "Next.js", "TypeScript", etc.
  - Multiple selection (AND logic)
  - "Clear All" button
  - Active filter highlighting (neon accent)
- [ ] Animate card reordering/filtering (Framer Motion)
- [ ] Mobile: horizontal scroll if needed

#### 3.4 Project Detail Modal
- [ ] Create ProjectModal component (Framer Motion)
  - Opens on card click
  - Displays full project details: title, description, screenshots, role, timeline
  - Tech stack as tag grid
  - Links: GitHub (external), Live Demo (external)
  - Close: Escape key, close button, click outside
- [ ] Mobile: full-screen modal or navigation to dedicated route
- [ ] Accessibility: focus trap, ARIA modal

### Acceptance Criteria
- [ ] Projects grid displays and filters correctly
- [ ] All 6+ projects visible and clickable
- [ ] Filtering with multiple tech categories works
- [ ] Modal opens/closes smoothly
- [ ] Images lazy-load and scale responsively
- [ ] Tech tags styled with neon accents
- [ ] Mobile fully functional (no horizontal scroll)

### Deliverables
- [ ] ProjectGrid, ProjectCard, FilterButtons, ProjectModal components
- [ ] `src/lib/data/projects.ts` with sample projects
- [ ] `.planning/PHASE-3-PLAN.md`
- [ ] `.planning/PHASE-3-LOG.md`
- [ ] Screenshot of grid and modal for portfolio

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Image load times | Use Next.js Image optimization, WebP format, CDN |
| Modal scroll outside | Use `overflow-hidden` on body when modal open |
| Filter animation lag | Profile with React Profiler, memoize components |

---

## **PHASE 4: Contact & Integration**

**Goal:** Enable visitor contact and optimize for search/social  
**Duration:** 7 days  
**Depends On:** Phase 1 complete  
**Status:** Blocked until Phase 1

### Scope

#### 4.1 Contact Form Component
- [ ] Create ContactForm component
  - Fields: Name, Email, Subject, Message (required)
  - Client-side validation (email format, required fields)
  - Submit button with loading state + spinner
  - Success message: "Message received! I'll reply within 48 hours."
  - Error handling with retry
  - Form clears on success
- [ ] Backend: integrate with service
  - Option A: Formspree.io (no-code)
  - Option B: Vercel Edge Functions + SendGrid
  - Option C: Simple Discord webhook
- [ ] Spam protection: honeypot field or CAPTCHA (optional)
- [ ] Rate limiting: 1 submission per 10 minutes per IP

#### 4.2 Social Links & Footer
- [ ] Create Footer component with:
  - Social icons (GitHub, LinkedIn, Twitter, Email)
  - Links open in new tab
  - Icons from Lucide React with neon hover effects
  - Copyright year (auto-update)
- [ ] Add social link data to `src/lib/data/social.ts`
- [ ] Accessibility: ARIA labels on icon links

#### 4.3 SEO & Metadata
- [ ] Update root `layout.tsx` metadata
  - Title: "Your Name | Full-stack Developer"
  - Description: "Interactive portfolio showcasing projects and skills"
  - OG Image: social preview image (1200x630)
  - OG URL, type, site_name
  - Twitter Card: summary_large_image
  - Author, canonical URL
- [ ] Create `public/robots.txt` (allow all, sitemap)
- [ ] Generate `sitemap.ts` (Vercel API route or static)
- [ ] Add JSON-LD schema (Person, CreativeWork for projects)
- [ ] Create `public/favicon.ico` and `favicon.svg`

#### 4.4 Email Notification
- [ ] Configure email backend to send notification to admin email
- [ ] Email template: formatted message from form
- [ ] Optional: send receipt email to visitor

### Acceptance Criteria
- [ ] Contact form submits successfully
- [ ] Form validates and shows errors
- [ ] Success/error messages display
- [ ] Form clears after submission
- [ ] Email received in inbox
- [ ] OG preview works on LinkedIn/Twitter
- [ ] SEO metadata in page source
- [ ] robots.txt and sitemap.xml accessible

### Deliverables
- [ ] ContactForm, Footer components
- [ ] SEO configuration and metadata
- [ ] Email backend integration
- [ ] `.planning/PHASE-4-PLAN.md`
- [ ] `.planning/PHASE-4-LOG.md`
- [ ] Email notification samples

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Email spam | Use honeypot field, rate limiting, CAPTCHA |
| Form submission fails | Add error boundary, retry logic, user feedback |
| OG image not fetching | Host image in public/, verify dimensions |

---

## **PHASE 5: Performance & Deployment**

**Goal:** Optimize for lighthouse, deploy to production, monitor  
**Duration:** 7 days  
**Depends On:** Phases 1-4 complete  
**Status:** Blocked until Phase 4

### Scope

#### 5.1 Lighthouse Optimization
- [ ] Run Lighthouse audit (PageSpeed Insights)
- [ ] Target scores:
  - Performance: ≥95
  - Accessibility: ≥95
  - Best Practices: ≥95
  - SEO: ≥95
- [ ] Address issues:
  - Remove unused CSS/JS
  - Image optimization (WebP, AVIF, responsive sizes)
  - Font optimization (font-display: swap, preload)
  - Async/defer scripts
  - Minify HTML, CSS, JS
  - Gzip compression

#### 5.2 Bundle Analysis
- [ ] Install `next/bundle-analyzer` or `webpack-bundle-analyzer`
- [ ] Audit bundle size (target: <200KB gzipped)
- [ ] Tree-shake unused icons from Lucide
- [ ] Lazy-load heavy components (canvas, DAG)
- [ ] Code-split routes if needed
- [ ] Generate bundle report for `.planning/`

#### 5.3 Performance Testing
- [ ] Real device testing: iPhone, Android, Chromebook
  - TTI < 1.5s on 4G
  - FCP < 800ms on 4G
  - CLS < 0.05
  - FID < 100ms
- [ ] WebVitals monitoring: integrate `next/analytics` or Vercel Analytics
- [ ] Synthetic monitoring: Lighthouse CI (optional)

#### 5.4 Mobile Performance
- [ ] Test on low-end Android device (if available)
- [ ] Verify animations don't stutter
- [ ] Check battery consumption
- [ ] Test with DevTools throttling (Slow 4G)
- [ ] Verify touch interactions (min 44x44px targets)

#### 5.5 Production Deployment
- [ ] Vercel:
  - Configure production environment
  - Set up domain (custom or vercel.app)
  - Enable auto-deploy on `main` branch
  - Configure preview deployments
- [ ] Or Cloudflare Pages (alternative)
- [ ] HTTPS/SSL: automatic with Vercel/Cloudflare
- [ ] DNS: point domain to hosting provider

#### 5.6 Monitoring & Analytics
- [ ] Set up Vercel Web Analytics (free)
  - Track page views, events (form submit, project click)
- [ ] Optional: Plausible, Umami, or PostHog
- [ ] Error tracking: Sentry (optional free tier)
- [ ] Set up alerts for 500 errors, high error rate

#### 5.7 Final QA & Launch
- [ ] UAT checklist (from REQUIREMENTS.md)
  - All sections render
  - Animations smooth
  - Form works
  - Links functional
  - Mobile responsive
- [ ] Manual QA on target browsers (Chrome, Safari, Firefox, Edge)
- [ ] Security audit: no XSS, CSRF, injection
- [ ] Verify no console errors or warnings
- [ ] Performance regression testing

### Acceptance Criteria
- [ ] Lighthouse score ≥95 (all categories)
- [ ] Bundle size <200KB gzipped
- [ ] TTI <1.5s, FCP <800ms on 4G
- [ ] CLS <0.05, FID <100ms
- [ ] Deployed to production (Vercel or Cloudflare)
- [ ] Custom domain working (if applicable)
- [ ] Analytics tracking active
- [ ] No console errors
- [ ] All UAT items passing

### Deliverables
- [ ] Bundle analysis report (`.planning/BUNDLE-REPORT.md`)
- [ ] Performance audit report (`.planning/PERFORMANCE-AUDIT.md`)
- [ ] Lighthouse report (screenshot/HTML)
- [ ] QA checklist (`.planning/QA-CHECKLIST.md`)
- [ ] Deployment documentation (`.planning/DEPLOYMENT.md`)
- [ ] `.planning/PHASE-5-PLAN.md`
- [ ] `.planning/PHASE-5-LOG.md`
- [ ] Live production URL

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Lighthouse fails <90 | Profile, identify bottleneck, optimize iteratively |
| Production outage | Enable Vercel error page, set up alerts |
| Performance regression | Use Lighthouse CI, compare before/after |

---

## Cross-Phase Dependencies

```mermaid
graph LR
    P1[Phase 1: Foundation]
    P2[Phase 2: Widgets]
    P3[Phase 3: Projects]
    P4[Phase 4: Contact]
    P5[Phase 5: Performance]
    
    P1 --> P2
    P1 --> P3
    P1 --> P4
    P2 --> P5
    P3 --> P5
    P4 --> P5
```

- **Phase 1** blocks all others (infrastructure dependency)
- **Phases 2, 3, 4** can be parallelized (independent features)
- **Phase 5** requires all others complete

---

## Success Criteria (Go/No-Go)

### Phase 1 ✓
- [ ] Vercel deployment successful
- [ ] Navbar and hero visible
- [ ] Mobile responsive
- [ ] <2s load time

### Phase 2 ✓
- [ ] Terminal responds to commands
- [ ] Canvas animates at 60 FPS
- [ ] DAG visible and interactive
- [ ] Stats dashboard displays

### Phase 3 ✓
- [ ] Projects grid displays 6+ projects
- [ ] Filtering works
- [ ] Modal opens/closes smoothly

### Phase 4 ✓
- [ ] Form submits
- [ ] Email received
- [ ] OG preview works

### Phase 5 ✓
- [ ] Lighthouse ≥95 all categories
- [ ] TTI <1.5s on 4G
- [ ] Production URL live
- [ ] Analytics tracking

---

## Rollback Plan

If a phase is blocked or fails UAT:
1. Create GitHub issue documenting the blocker
2. Roll back to last stable commit: `git revert`
3. Identify root cause
4. Plan remediation task or descope feature
5. Re-plan phase with reduced scope

---

## Next Steps

1. ✅ All planning artifacts created (this document)
2. → Run `/gsd-plan-phase 1` for detailed Phase 1 task breakdown
3. → Execute Phase 1 with `/gsd-execute-phase 1`
4. → Verify Phase 1 with `/gsd-verify-work`
5. → Repeat for Phases 2-5

---

**Document Owner:** You  
**Last Updated:** 2026-11-04  
**Roadmap Approved:** ✅  
**Ready for Phase 1 Planning:** ✅

