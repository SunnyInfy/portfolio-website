# IDENTITY.md

Who the portfolio is for and what makes it _this person's_. Planners turn these
themes into the "living widgets" required by [DESIGN-REFERENCE.md](DESIGN-REFERENCE.md).
Every signature interaction must map back to a theme here, so the site is
portfolio evidence, not borrowed demos.

## Owner facts (fill in — currently placeholder)

- **Name:** [TODO]
- **Role / one-line positioning:** [TODO — not "full-stack developer"; something
  that names the math/AI/automation angle, e.g. "I build thinking systems"]
- **Links:** GitHub [TODO] · LinkedIn [TODO] · X [TODO] · email [TODO]
- **Résumé / proof links:** [TODO]

## Core themes (the differentiators)

1. **Math** — attractors, fields, probability, geometry. Visual + tunable.
2. **Chess** — positions, engines, evaluation, game trees.
3. **AI tools** — models, pipelines, agents, on-device/edge inference.
4. **Automation** — workflows, pipelines, things running on their own.

## Theme → signature widget map (invent these; do not copy the reference)

| Theme      | Living widget idea (the visitor interacts, and it's _your_ work)                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Math       | **Tunable field hero** — GPU particle/vector field the visitor pulls; sliders expose the underlying math (gravity, flow, chaos). Doubles as the 3D hero. |
| Chess      | **Playable eval board** — drop pieces, watch a real evaluation bar / best-line search animate the game tree.                                             |
| AI tools   | **Live inference/agent demo** — a real request timed on screen (honest metric), or an on-page model doing one small real task.                           |
| Automation | **Running pipeline** — an animated DAG that reflects a _real_ automation you built (e.g. n8n/CI), with live-ish status, not a hardcoded diagram.         |

The existing widgets ([CanvasVisualizer](../src/components/widgets/CanvasVisualizer.tsx),
[PipelineDAG](../src/components/widgets/PipelineDAG.tsx),
[Terminal](../src/components/widgets/Terminal.tsx)) are seeds — they must be
re-pointed at these themes and leveled up from generic to personal.

## Portfolio requirement

Alongside the spectacle, the site must still **portray the portfolio**: real
projects with real outcomes, a résumé/contact path, and crawlable text. Spectacle
is the hook; the work is the payload. Both are required — see the roadmap.

## Guardrail for reviewers

FLAG any signature section that (a) uses placeholder/lorem content, (b) is a
generic demo not tied to a theme above, or (c) positions the owner generically
instead of by the math/AI/automation angle.
