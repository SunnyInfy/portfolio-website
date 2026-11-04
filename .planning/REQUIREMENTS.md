# Developer Portfolio Website - REQUIREMENTS.md

**Version:** 1.0.0  
**Date:** 2026-11-04  
**Status:** Scoped & Approved

---

## Product Overview

A single-page, interactive developer portfolio website built with Next.js, TypeScript, Tailwind CSS, and Framer Motion. Dark-mode cyberpunk aesthetic with neon accents, showcasing projects, skills, and interactive technical demonstrations.

---

## User Stories & Acceptance Criteria

### **Epic 1: Homepage & First Impressions**

#### US-1.1: Hero Section with Eye-Catching Introduction
**As a** visitor landing on the portfolio  
**I want** an immediate, engaging visual introduction  
**So that** I'm compelled to explore further

**Acceptance Criteria:**
- [ ] Hero displays full-height viewport (100vh)
- [ ] Animated gradient background or particle effect
- [ ] Headline with name and tagline animates in on page load
- [ ] Call-to-action buttons (Explore, Contact) with hover states
- [ ] Mobile-optimized: stacks vertically, readable at 320px
- [ ] Hero section fully visible without scroll on mobile (adjust copy if needed)

#### US-1.2: Dark Theme with Cyberpunk Aesthetic
**As a** designer-conscious visitor  
**I want** a cohesive, modern dark-mode interface  
**So that** the portfolio feels cutting-edge and technical

**Acceptance Criteria:**
- [ ] Base background: `#07090e` (deep obsidian)
- [ ] Text: Light gray/white with sufficient contrast (WCAG AA ≥4.5:1)
- [ ] Accent colors: Cyan (`#00d4ff`), Magenta (`#ff006e`), Lime (`#00ff41`)
- [ ] Consistent theming across all pages and components
- [ ] No white background anywhere in v1
- [ ] Hover states use neon accent colors

#### US-1.3: Responsive Navigation Bar
**As a** visitor  
**I want** a sticky navigation bar to jump between sections  
**So that** I can quickly find what I'm looking for

**Acceptance Criteria:**
- [ ] Navbar sticks to top on scroll
- [ ] Logo/brand on left, section links (About, Projects, Contact) on right
- [ ] Mobile: hamburger menu drawer with smooth animation
- [ ] Active section highlighted with accent color
- [ ] Navbar height: 64px desktop, 56px mobile
- [ ] Semi-transparent background with backdrop blur (glassmorphism)

---

### **Epic 2: Interactive Widgets (Wow Factor)**

#### US-2.1: Floating Terminal Widget
**As a** technical visitor  
**I want** an interactive terminal that responds to commands  
**So that** I'm impressed by interactive capability and playfulness

**Acceptance Criteria:**
- [ ] Widget floats in bottom-right corner (desktop), full-width on mobile
- [ ] Displays fake commands: `about`, `skills`, `projects`, `contact`, `clear`
- [ ] Each command returns styled text (ASCII art welcome, skill tree, etc)
- [ ] Command palette: type `/` to autocomplete available commands
- [ ] Smooth fade-in/out animations on command output
- [ ] Minimize/close buttons
- [ ] Persists state in sessionStorage
- [ ] Keyboard: Enter to execute, Arrow Up/Down for history

**Screen Interactions:**
```
$ about
[Displays developer bio with ASCII art]

$ skills
[Shows skill categories as tree structure]

$ projects
[Linked shortlist of recent projects]

$ clear
[Clears terminal]
```

#### US-2.2: Generative Canvas Visualizer
**As a** visitor interested in creative tech  
**I want** to see a continuously animating mathematical visualization  
**So that** I'm impressed by visual polish and algorithmic interest

**Acceptance Criteria:**
- [ ] Canvas renders Lorentz Attractor or Perlin noise flow field
- [ ] Updates at 60 FPS (useAnimationFrame hook)
- [ ] Color palette: neon accents on dark background
- [ ] Trails or particle effects for visual interest
- [ ] Optional: Mouse interaction to influence flow
- [ ] Mobile: simplified version or disabled on low-end devices
- [ ] Performance: <2MB canvas lib (consider Canvas API only, no Three.js if possible)

#### US-2.3: AI/Automation Pipeline DAG Visualization
**As a** visitor with interest in automation  
**I want** to see a diagram of AI/automation workflows  
**So that** I understand the technical depth of this developer

**Acceptance Criteria:**
- [ ] Shows node-graph of pipeline stages (Data → Model → Inference → Output)
- [ ] Animated data flow between nodes (particles or gradients moving)
- [ ] Nodes clickable to reveal details
- [ ] Responsive layout (adapts to screen size)
- [ ] Mobile: simplified version or collapsible
- [ ] Built with React Flow or custom SVG (avoid heavy D3)

#### US-2.4: Live Performance Stats Dashboard (Bento Grid)
**As a** visitor interested in technical metrics  
**I want** to see live or simulated performance statistics  
**So that** I understand the developer's focus on performance

**Acceptance Criteria:**
- [ ] Grid of metric cards (e.g., "Lighthouse Score", "Avg Response Time", "Uptime")
- [ ] Values update via simulated data or real Web Vitals API
- [ ] Color-coded status: green (good), yellow (fair), red (needs work)
- [ ] Icons from Lucide React
- [ ] Bento layout: varied card sizes for visual interest
- [ ] Mobile: single-column or 2-column layout

---

### **Epic 3: Project Showcase**

#### US-3.1: Projects Grid with Tech Stack Display
**As a** employer or collaborator  
**I want** to see selected projects with tech stacks  
**So that** I understand the developer's technical range

**Acceptance Criteria:**
- [ ] Grid of project cards (3-col desktop, 1-col mobile, 2-col tablet)
- [ ] Each card shows: project name, description (2-3 lines), tech stack tags, image/preview
- [ ] Tech stack tags styled with accent colors
- [ ] Hover animation: scale, shadow, or gradient overlay
- [ ] Click to expand or link to GitHub/live demo
- [ ] Images optimized (lazy-loaded, responsive srcset)
- [ ] At least 4-6 showcase projects in data

#### US-3.2: Project Filtering by Technology
**As a** visitor interested in specific tech  
**I want** to filter projects by technology  
**So that** I quickly find relevant work

**Acceptance Criteria:**
- [ ] Filter buttons above grid (e.g., "React", "Next.js", "TypeScript", "AI")
- [ ] Multiple filters can be active simultaneously (AND logic)
- [ ] Smooth animation when cards filter/reorder
- [ ] "Clear All" button
- [ ] Responsive: horizontal scroll on mobile if needed
- [ ] Active filter button highlighted

#### US-3.3: Detailed Project Modal or Page
**As a** employer  
**I want** to see deep project details  
**So that** I understand the scope and impact

**Acceptance Criteria:**
- [ ] Click project card to open modal or dedicated page
- [ ] Displays: full description, screenshots, GitHub link, live demo link
- [ ] Shows role, timeline, key features, lessons learned
- [ ] Tech stack visualized as tag cloud or grid
- [ ] Close modal with Escape key or close button
- [ ] Mobile: full-screen modal or page

---

### **Epic 4: Contact & Professional Links**

#### US-4.1: Contact Form
**As a** potential employer or collaborator  
**I want** to send a message directly from the portfolio  
**So that** I can reach out without leaving the site

**Acceptance Criteria:**
- [ ] Form fields: Name, Email, Subject, Message
- [ ] Client-side validation (required fields, email format)
- [ ] Submit button with loading state
- [ ] Success message: "Message received! I'll reply within 48 hours."
- [ ] Error handling: display error if submission fails
- [ ] Form clears on successful submit
- [ ] Optional: integrate with Vercel Edge Functions or formspree.io

#### US-4.2: Social & Professional Links
**As a** visitor  
**I want** to find social profiles and contact info  
**So that** I can follow or reach out via preferred channel

**Acceptance Criteria:**
- [ ] Footer section with links to: GitHub, LinkedIn, Twitter, Email
- [ ] Icons from Lucide React with neon hover effects
- [ ] Links open in new tab
- [ ] Accessible: proper aria-labels
- [ ] Mobile-friendly spacing

#### US-4.3: SEO & Metadata
**As a** search engine crawler  
**I want** proper metadata  
**So that** the portfolio ranks well and previews nicely

**Acceptance Criteria:**
- [ ] Next.js metadata API: title, description, OG image
- [ ] Twitter Card meta tags
- [ ] Canonical URL
- [ ] robots.txt and sitemap.xml generated
- [ ] Structured JSON-LD for person schema

---

### **Epic 5: Performance & Responsiveness**

#### US-5.1: Fast Initial Load
**As a** visitor on a 4G connection  
**I want** the site to load quickly  
**So that** I don't bounce

**Acceptance Criteria:**
- [ ] First Contentful Paint (FCP) < 800ms
- [ ] Time to Interactive (TTI) < 1.5s
- [ ] Lighthouse Performance score ≥95
- [ ] Bundle size (gzipped) < 200KB
- [ ] No render-blocking resources

#### US-5.2: Smooth 60 FPS Animations
**As a** visitor  
**I want** animations to feel responsive and smooth  
**So that** the interface feels polished

**Acceptance Criteria:**
- [ ] All animations run at 60 FPS (measure with DevTools)
- [ ] Framer Motion configured with GPU-accelerated transforms
- [ ] `will-change` CSS used sparingly
- [ ] Mobile: detect `prefers-reduced-motion` and disable animations
- [ ] No janky layout shifts (CLS < 0.05)

#### US-5.3: Mobile Responsiveness
**As a** mobile visitor  
**I want** the site to work perfectly on my phone  
**So that** I can view it anywhere

**Acceptance Criteria:**
- [ ] Fully responsive 320px - 1440px
- [ ] Touch-friendly: buttons ≥44x44px, spacing ≥8px
- [ ] No horizontal scroll
- [ ] Images scale responsively
- [ ] Navigation adapts (hamburger menu on mobile)
- [ ] Mobile-first approach in CSS

#### US-5.4: Accessibility (WCAG 2.1 AA)
**As a** visitor with accessibility needs  
**I want** the site to be usable with assistive technology  
**So that** everyone can view this portfolio

**Acceptance Criteria:**
- [ ] Keyboard navigation: Tab through all interactive elements
- [ ] Screen reader: semantic HTML, ARIA labels where needed
- [ ] Color contrast: ≥4.5:1 for body text, ≥3:1 for large text
- [ ] Focus indicators visible
- [ ] Images have alt text
- [ ] Form labels properly associated
- [ ] No color-only information conveyance

---

## Feature Data Requirements

### Projects Data Structure
```typescript
interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  technologies: string[];  // e.g., ["React", "Next.js", "TypeScript"]
  imageUrl: string;
  liveUrl?: string;
  githubUrl: string;
  role: string;  // e.g., "Full-stack Developer"
  timeline: string;  // e.g., "Sep 2024 - Nov 2024"
  featured: boolean;
}
```

### Skills Data Structure
```typescript
interface Skill {
  category: string;  // "Frontend", "Backend", "Tools", "AI/ML"
  items: string[];
}
```

### Experience Data Structure
```typescript
interface Experience {
  company: string;
  position: string;
  timeline: string;
  description: string;
}
```

---

## Design System Tokens

### Colors
- **Background:** `#07090e`
- **Surface:** `#0f1418`
- **Text Primary:** `#f5f5f5`
- **Text Secondary:** `#a0a0a0`
- **Accent Cyan:** `#00d4ff`
- **Accent Magenta:** `#ff006e`
- **Accent Lime:** `#00ff41`
- **Border:** `#1a1f2e`

### Typography
- **Font Stack (Monospace):** JetBrains Mono, Geist Mono, `monospace`
- **Font Stack (Body):** Inter, Geist Sans, -apple-system, sans-serif
- **Headlines:** Monospace, bold, 3.5-2rem
- **Body:** Body font, regular, 1rem
- **Small:** 0.875rem

### Spacing
- Base unit: 0.25rem (4px)
- Common: 0.5rem (8px), 1rem (16px), 1.5rem (24px), 2rem (32px)

### Animation
- Duration: 200ms (quick), 300ms (standard), 500ms (emphasis)
- Easing: `cubic-bezier(0.4, 0, 0.2, 1)` (standard)

---

## Out of Scope (V1)

- Blog / Articles section
- Backend database or API
- User accounts / authentication
- Multi-language support
- E-commerce or donations
- Real-time chat or notifications
- Dark mode toggle (dark-only v1)

---

## Acceptance Criteria Summary (UAT Checklist)

### Phase 1: Foundation ✓
- [ ] Dark theme applied globally
- [ ] Navbar functional and responsive
- [ ] Hero section renders and animates
- [ ] No console errors or warnings
- [ ] Mobile responsive (320px+)

### Phase 2: Widgets ✓
- [ ] Terminal widget appears and responds to commands
- [ ] Canvas visualizer animates smoothly at 60 FPS
- [ ] Pipeline DAG renders and animates
- [ ] Performance stats dashboard displays
- [ ] No performance regressions

### Phase 3: Projects ✓
- [ ] Project grid displays 6+ projects
- [ ] Filtering works with multiple categories
- [ ] Project modal opens and displays details
- [ ] Tech stack tags visible and styled
- [ ] Images load and lazy-load properly

### Phase 4: Contact ✓
- [ ] Contact form validates and submits
- [ ] Success/error messages display
- [ ] Social links functional
- [ ] SEO metadata in place
- [ ] OG image and Twitter Card preview

### Phase 5: Performance & Deploy ✓
- [ ] Lighthouse Score ≥95 (all categories)
- [ ] Bundle size < 200KB gzipped
- [ ] Deployed to Vercel or Cloudflare
- [ ] Custom domain working
- [ ] Analytics tracking in place

---

## Dependencies & Integrations

### Third-Party Services
- **Email:** Formspree, SendGrid, or Vercel Edge Functions
- **Analytics:** Vercel Web Analytics (free) or Plausible
- **Hosting:** Vercel (preferred) or Cloudflare Pages
- **CDN:** Vercel Edge Network or Cloudflare CDN
- **Domain:** Custom domain (optional v1)

### Package Dependencies
- `next` (14.0+)
- `react`, `react-dom`
- `tailwindcss` (4.0+)
- `framer-motion` (latest)
- `lucide-react`
- `typescript`
- Dev: `vitest`, `@testing-library/react`, `prettier`, `eslint`

---

## Sign-Off

**Product Owner:** You  
**Requirements Approved:** [Date]  
**Next: ROADMAP.md** → Phase breakdown and implementation roadmap

