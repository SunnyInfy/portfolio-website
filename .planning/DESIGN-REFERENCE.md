# DESIGN-REFERENCE.md

The visual and experiential north star. Every planner, executor, and the verifier
reads this before working. The site is judged against this, not just against
task-completion or Lighthouse scores.

## North star

**Principle: the site must feel alive.** Motion, 3D, and interactivity are the
product — not decoration layered on a document. A visitor should be able to
_touch, drive, break, and leave a mark on_ the page. If a section is static text
in a styled box, it is below ambition.

Reference (aesthetic + interaction model, **not** to be copied): https://geekyorion.com/

## What to borrow (principles)

- **A 3D hero that responds to input** — a large GPU-driven particle/line system
  the visitor can pull, drag, or disturb. This is the first impression.
- **Living widgets, each one a real thing you built** — not generic demos. Every
  interactive block doubles as portfolio evidence.
- **A guided / conversational element** — a way to "ask the site" to take you
  somewhere or explain the stack.
- **A live, honest metric** — something timed or measured in real time while the
  visitor watches (e.g. a real backend request), not a hardcoded number.
- **An interactive finale** — a sandbox the visitor can play in, and a way to
  leave a trace (a visitor mark/guestbook).
- **A spec sheet** — the tech stack presented as the "under the hood" reveal.

## What NOT to copy (originality rule)

Borrow the _principles_ above; invent the _content_. Do **not** reproduce
geekyorion's specific set pieces — no saloon/car, no identical holographic
terrain, no "Orion" assistant, no star-sky guestbook as-is. The set pieces here
come from [IDENTITY.md](IDENTITY.md): math, chess, AI tooling, automation. A
reviewer should FLAG any section that reads as a clone of the reference.

## Performance budget is ambition-gated

Richness decides the budget, not the reverse. A GPU hero legitimately costs more
than a text page. Order of operations when planning:

1. Decide the experience (this file + IDENTITY.md).
2. Size the performance envelope to protect it — lazy-load heavy scenes, gate 3D
   behind capability + `prefers-reduced-motion`, ship a static fallback.
3. Only then set numeric targets.

The old caps (`no_three_js`, hard `<200KB` first-load, Lighthouse 95 as a gate)
are **retired** — see [config.json](config.json) `experience` block. 3D/WebGL
(Three.js / react-three-fiber or raw WebGL) is **allowed and expected** for the
hero and at least one signature widget.

## Accessibility floor (non-negotiable, coexists with ambition)

- Full keyboard path to all content; 3D scenes are enhancement, never the only route.
- Honor `prefers-reduced-motion`: swap animated scenes for a still frame.
- Static, crawlable fallback content behind every canvas/WebGL block for SEO + no-JS.

## Review hook

`gsd-ui-review` runs against this file. Verdicts:

- **BLOCK** — broken or inaccessible.
- **FLAG** — functional but _below ambition_ (static where it should live, or a
  clone of the reference).
- **PASS** — alive, original, accessible.
