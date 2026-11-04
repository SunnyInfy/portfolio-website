# Phase 1 Quick Start Guide

## 🚀 Start Here

You have **4 detailed plans** ready to execute:

1. **Plan 01** (Wave 1) — Project Init & Theme System (1-2 hours)
2. **Plan 02** (Wave 2) — Responsive Navbar (1-2 hours)
3. **Plan 03** (Wave 2) — Hero & Page Structure (1-2 hours)
4. **Plan 04** (Wave 3) — Deployment & Lighthouse Audit (2-3 hours)

---

## 📋 Today's Agenda

### ✅ Start with Plan 01

**File:** `.planning/phases/01-foundation/01-01-PLAN.md`

**What you'll build:**
- Next.js 14 project initialized
- Dark theme (#07090e) configured
- Tailwind CSS v4 with neon accents (cyan/magenta/lime)
- React Context for theme management
- TypeScript strict mode enabled

**Time:** ~1-2 hours

**Command to start dev server after Plan 01:**
```bash
npm run dev
# Visit http://localhost:3000
```

---

## 🎯 Execution Plan

### Day 1

**Wave 1 (Sequential):**
1. Complete **Plan 01** (Project Init & Theme) — ~1-2 hours
2. Verify: `npm run build` passes, localhost:3000 shows dark theme

**Wave 2 (Parallel — after Wave 1):**
3. Execute **Plan 02** (Navbar) in one terminal
4. Execute **Plan 03** (Hero & Sections) in another terminal (parallel is OK since no file conflicts)
5. Time: ~2-3 hours total for both

### Day 2

**Wave 3 (Sequential — after Waves 1-2):**
6. Complete **Plan 04** (Deployment & Vercel)
7. Run Lighthouse audit
8. Verify scores ≥90 on mobile and desktop

---

## 📁 File Structure You'll Create

```
portfolio-website/
├── .env.example
├── package.json (framer-motion, lucide-react added)
├── tsconfig.json (strict mode)
├── tailwind.config.ts (dark mode config)
├── next.config.js
├── vercel.json
├── DEPLOYMENT.md
│
├── app/
│   ├── layout.tsx (ThemeProvider wrapper)
│   ├── page.tsx (Hero, About, Skills, Contact)
│   ├── globals.css (dark theme, smooth scroll)
│   └── components/
│       ├── Navbar.tsx
│       ├── MobileMenu.tsx
│       ├── Hero.tsx
│       ├── About.tsx
│       ├── Skills.tsx
│       └── Contact.tsx
│
└── lib/
    ├── theme.ts (React Context)
    ├── colors.ts (color tokens)
    └── animations.ts (Framer Motion presets)
```

---

## 🎨 Design System

### Colors
- **Dark Background:** `#07090e` (almost black)
- **Text Default:** `#e0e0e0` (light gray)
- **Text Secondary:** `#888888` (medium gray)
- **Neon Accents:**
  - Cyan: `#00d9ff`
  - Magenta: `#ff00ff`
  - Lime: `#00ff00`

### Breakpoints
- **Mobile:** <768px (hamburger menu)
- **Tablet/Desktop:** ≥768px (full navbar)

### Sizes
- **Navbar Height:** 64px (h-16)
- **Padding:** 16px horizontal (px-4), 8px vertical (py-2)

---

## ⚡ Performance Targets

By end of Phase 1:
- ✅ Lighthouse ≥90 (mobile + desktop)
- ✅ TTI <1.5s on 4G
- ✅ Core Web Vitals pass (LCP <2.5s, CLS <0.1)
- ✅ Bundle <200KB gzipped
- ✅ 60fps animations

---

## 🛠️ Before You Start

### Prerequisites
- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] GitHub account (for Vercel deployment)
- [ ] Vercel account (free tier fine)
- [ ] Git installed (`git --version`)

### Commands You'll Need

```bash
# Check Node version
node --version          # Should be 18.x or higher

# Create Next.js project (Plan 01, Task 1)
npx create-next-app@14 --typescript --tailwind --app --no-eslint --no-git

# Development
npm run dev             # Start dev server
npm run build           # Build for production
npm run start           # Start production server

# Verification
npx tsc --noEmit        # Check TypeScript
npm run build           # Verify production build
```

---

## 🚨 Common Gotchas

1. **Tailwind v4** — Make sure it's installed (not v3). Check `package.json`.
2. **Next.js App Router** — Use App Router (not Pages Router).
3. **TypeScript Strict Mode** — Required. Will catch many errors early.
4. **Dark Theme Application** — Must apply dark class to `<html>` element via ThemeProvider.
5. **Framer Motion Imports** — Only in Client Components (use 'use client' directive).
6. **Environment Variables** — Never commit `.env.local`. Use `.env.example` as template.

---

## 📊 Success Criteria Checklist

### End of Wave 1 (Plan 01)
- [ ] `npm run dev` works without errors
- [ ] localhost:3000 shows dark background (#07090e)
- [ ] Heading "Developer Portfolio" visible with neon-cyan accent
- [ ] `npm run build` completes successfully
- [ ] `npx tsc --noEmit` shows zero errors
- [ ] Refreshing page keeps dark theme (localStorage working)

### End of Wave 2 (Plans 02 & 03)
- [ ] Navbar sticky at top, visible on scroll
- [ ] Desktop (≥768px): full navbar with links
- [ ] Mobile (<768px): hamburger icon visible
- [ ] Hamburger menu opens/closes smoothly with animation
- [ ] Hero section shows headline, tagline, buttons
- [ ] Hero animates smoothly on page load
- [ ] About, Skills, Contact sections visible below hero
- [ ] Clicking navbar links smoothly scrolls to sections
- [ ] No horizontal scrolling on any device size
- [ ] All animations 60fps (Chrome DevTools Performance shows 60fps)

### End of Wave 3 (Plan 04)
- [ ] Production URL live on Vercel (e.g., yourportfolio.vercel.app)
- [ ] Lighthouse Mobile: Performance ≥90, Accessibility ≥90, Best Practices ≥90, SEO ≥90
- [ ] Lighthouse Desktop: All scores ≥90
- [ ] Core Web Vitals pass (LCP <2.5s, CLS <0.1)
- [ ] Preview deployments work (create PR, Vercel posts preview URL)
- [ ] No console errors when visiting production site
- [ ] Mobile responsive design works on production

---

## 🎓 Learning Resources

If you're new to any of these technologies:

- **Next.js 14:** https://nextjs.org/docs → Start with "Getting Started"
- **TypeScript:** https://www.typescriptlang.org/docs/ → "Handbook"
- **Tailwind CSS:** https://tailwindcss.com/docs → "Getting Started"
- **Framer Motion:** https://www.framer.com/motion/ → "Features" → "Animate Presence"
- **React Hooks:** https://react.dev/reference/react/hooks (useState, useEffect, useContext)

---

## 📞 Need Help?

**Each plan has:**
- Detailed tasks with exact implementation instructions
- Verification steps to check your work
- Threat model documenting security considerations
- Success criteria that's measurable

**If you get stuck:**
1. Re-read the task's `<action>` section — it's very specific
2. Check the `<verify>` command — run it to confirm
3. Review the `<done>` criteria — what should be true?

---

## 🚀 Ready?

**Start with Plan 01:**

1. Open `.planning/phases/01-foundation/01-01-PLAN.md`
2. Read the entire plan (5-10 min)
3. Execute Task 1: Initialize Next.js project
4. Execute Task 2: Configure Tailwind dark mode
5. Execute Task 3: Create theme context provider
6. Verify each task completes
7. Move to Plan 02 when done

**Estimated total time for Phase 1:** 2-3 days

Good luck! 🎉
