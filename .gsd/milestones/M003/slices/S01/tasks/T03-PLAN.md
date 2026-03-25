---
estimated_steps: 5
estimated_files: 5
skills_used:
  - ui-ux-pro-max
---

# T03: Wire representative app-shell adoption and capture static proof

**Slice:** S01 — Design system and shared application shell
**Milestone:** M003

## Description

Close the slice by proving the shared system is real, wired, and reusable. This task should apply the new shell and component language to representative app-level route-hosting seams spanning public and work-oriented contexts, then record static proof showing which shared assets downstream slices must inherit.

## Steps

1. Inspect the shared shell/component outputs from earlier tasks and identify representative route-hosting seams that can prove cross-surface reuse without doing full route redesign work.
2. Wire the new shared shell/component treatments into the top-level app shell and at least representative public-facing and work-oriented host surfaces.
3. Confirm the wiring preserves contextual differences between public and reviewer areas while keeping one coherent design language.
4. Run build proof and targeted static inspection to verify the shared assets are actually consumed by app-level surfaces.
5. Write a concise summary artifact describing the shared assets, the representative adoption points, and what S02-S04 must inherit.

## Must-Haves

- [ ] Representative shell adoption proves the shared system is wired into real frontend seams rather than existing only as unused tokens.
- [ ] A static proof artifact names the shared files and adoption points that later slices must consume, supporting downstream redesign work and S05 verification.

## Verification

- `pnpm --dir front-end run build`
- `rg -n "shared|shell|design-system|token" front-end/src .gsd/milestones/M003/slices/S01`

## Observability Impact

- Signals added/changed: Shared-system adoption becomes statically traceable through route-shell imports/composition and a named slice proof artifact.
- How a future agent inspects this: Review the touched app-shell/route-hosting files, `front-end/src/styles.css`, and `.gsd/milestones/M003/slices/S01/S01-SUMMARY.md`, then rerun build proof.
- Failure state exposed: Unused shared assets, broken composition, or shell divergence become visible through missing references and compile failures.

## Inputs

- `front-end/src/styles.css` — shared token and variant layer from earlier tasks
- `front-end/src/app/app.routes.ts` — route-hosting map for representative adoption
- `front-end/src/app/` — shared shell/component seams created or normalized earlier in the slice
- `.gsd/milestones/M003/slices/S01/tasks/T02-PLAN.md` — prior task contract describing the shared treatments to wire

## Expected Output

- `front-end/src/app/app.routes.ts` — representative shell-level wiring aligned with the shared system
- `front-end/src/app/` — app-shell or representative host-surface adoption of the new shared patterns
- `.gsd/milestones/M003/slices/S01/S01-SUMMARY.md` — static proof artifact describing shared assets and adoption points
- `.gsd/milestones/M003/slices/S01/tasks/T03-PLAN.md` — executable task contract for the executor
