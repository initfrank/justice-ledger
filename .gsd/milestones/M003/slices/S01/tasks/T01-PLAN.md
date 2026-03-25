---
estimated_steps: 4
estimated_files: 3
skills_used:
  - ui-ux-pro-max
---

# T01: Define the shared token and primitive layer

**Slice:** S01 — Design system and shared application shell
**Milestone:** M003

## Description

Establish the shared visual foundation for M003 by turning the global frontend styling seam into an explicit sober institutional token layer. This task should remove futuristic drift at the source and create reusable primitives for color, typography, spacing, surfaces, borders, radii, motion, and focus states that later tasks and slices can inherit without repainting pages independently.

## Steps

1. Inspect `front-end/src/styles.css` and the adjacent frontend entry seams to confirm how the current global theme is expressed and where the shared token layer should live.
2. Normalize `front-end/src/styles.css` into a documented token/primitive layer that sets the non-futuristic palette, typography rhythm, spacing scale, borders, radii, shadows, and interaction-state defaults.
3. Keep compatibility with the existing Angular + Tailwind + DaisyUI stack by expressing the foundation as shared CSS variables/classes or equivalent primitives rather than route-local overrides.
4. Ensure the resulting token layer is inspectable and compiles cleanly so downstream tasks can reuse it directly.

## Must-Haves

- [ ] `front-end/src/styles.css` contains substantive shared tokens/primitives that clearly establish the sober modern non-futuristic direction required by R044.
- [ ] The foundation is reusable and documented enough that later shared shell/component work can build on it instead of redefining palette and spacing ad hoc.

## Verification

- `test -f front-end/src/styles.css`
- `pnpm --dir front-end run build`

## Inputs

- `front-end/src/styles.css` — existing global styling seam to normalize into the shared token layer
- `front-end/src/app/app.routes.ts` — route map used to keep the design system aligned with the surfaces it must later support
- `.gsd/milestones/M003/slices/S01/S01-PLAN.md` — slice contract and proof target for this task

## Expected Output

- `front-end/src/styles.css` — shared token and primitive layer for M003 visual-system work
- `.gsd/milestones/M003/slices/S01/tasks/T01-PLAN.md` — executable task contract for the executor
