# ROADMAP v2 — "Living Portfolio"

**Supersedes** the v1 roadmap ([ROADMAP.md](ROADMAP.md)), which shipped a correct
but static site. v2 re-aims the existing codebase at the north star in
[DESIGN-REFERENCE.md](DESIGN-REFERENCE.md), themed by [IDENTITY.md](IDENTITY.md).

**Status:** Ready to plan (`/gsd-plan-phase 1` against this roadmap)
**Premise:** keep the shipped foundation (Next 14, theme, nav, SEO, contact,
deploy pipeline). Replace _spectacle and content_, not the plumbing.

---

## What changes vs v1

| v1 (shipped)                            | v2 (target)                                          |
| --------------------------------------- | ---------------------------------------------------- |
| Static gradient hero, text + CTAs       | GPU particle/vector-field hero the visitor pulls     |
| Generic Lorenz canvas demo              | Themed, tunable math field tied to identity          |
| Hardcoded DAG diagram                   | Pipeline reflecting a _real_ automation you built    |
| Placeholder "full-stack developer" copy | Positioning + real projects from IDENTITY.md         |
| `no_three_js`, perf-as-gate             | 3D allowed, ambition-gated budget                    |
| Verify = tasks + Lighthouse             | Verify = tasks + Lighthouse + UI-review vs reference |

---

## Phase V1 — Content + Identity truth pass _(unblocks everything; do first)_

**Goal:** replace every placeholder with real identity + projects so later
spectacle has real payload.

- Fill the TODOs in [IDENTITY.md](IDENTITY.md) (name, positioning, links, résumé).
- Real projects in `src/lib/data/projects.ts`; real socials in `src/lib/data/social.ts`.
- Rewrite Hero/About copy off the math/AI/automation angle (retire "full-stack developer").
- Metadata, JSON-LD, OG image reflect the real person.
  **Done when:** no lorem/placeholder remains; `grep` for TODO/placeholder is clean.

## Phase V2 — The living 3D hero _(signature; highest risk → do early)_

**Goal:** first impression is a GPU scene the visitor can disturb — the "math" theme.

- Add WebGL renderer (react-three-fiber or raw WebGL); particle/vector field.
- Pointer interaction (pull/drag); 2–3 sliders exposing the math.
- Capability gate + `prefers-reduced-motion` → static fallback frame.
- Lazy-load via `next/dynamic`; crawlable text behind it.
  **Done when:** hero reacts to input at 60fps on desktop, degrades gracefully,
  UI-review PASSes it as "alive + original."

## Phase V3 — Signature widgets from themes

**Goal:** turn seed widgets into personal, interactive portfolio evidence.

- **Chess:** playable board with a real evaluation/best-line animation.
- **AI tools:** one real on-page inference or a live-timed request (honest metric).
- **Automation:** re-point `PipelineDAG` at a real workflow with live-ish status.
- Re-theme `CanvasVisualizer` + `Terminal` toward identity (retire generic demos).
  **Done when:** each widget maps to an IDENTITY theme and uses real data/work.

## Phase V4 — Interactive finale + guide

**Goal:** the geekyorion-style payoff, reimagined originally.

- A sandbox the visitor can play in (tied to the math/chess/AI toys above).
- A "guide" affordance — ask-the-site navigation or a lightweight assistant.
- A visitor-trace/guestbook that is _not_ a star-sky clone.
  **Done when:** a visitor can play _and_ leave a mark; nothing clones the reference.

## Phase V5 — Perf, a11y, deploy (ambition-gated)

**Goal:** protect the experience within the budget in [config.json](config.json).

- Lazy/capability-gate all heavy scenes; verify static + no-JS fallbacks.
- Lighthouse on the fallback path ≥90; full keyboard path; reduced-motion verified.
- Deploy to Vercel; wire the real contact backend + analytics.
  **Done when:** fast on the fallback path, rich on capable devices, a11y floor met.

---

## Review gate (new, every phase)

Run `gsd-ui-review` against [DESIGN-REFERENCE.md](DESIGN-REFERENCE.md). A phase is
not done on green tests alone — it must earn **PASS** (alive, original, accessible),
not merely avoid **BLOCK**.

## Sequencing

V1 first (unblocks content). V2 early (highest technical risk). V3–V4 build on V2.
V5 last. V2 and V3 widgets can parallelize once V1 lands.
