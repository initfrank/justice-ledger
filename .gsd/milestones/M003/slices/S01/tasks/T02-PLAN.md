---
estimated_steps: 5
estimated_files: 6
skills_used:
  - ui-ux-pro-max
  - frontend-design
---

# T02: Create shared shell and component treatment seams

**Slice:** S01 — Design system and shared application shell
**Milestone:** M003

## Description

Build the reusable application-level styling and composition seams that downstream route slices will inherit. This task should translate the new token layer into inspectable shared treatments for page containers, headers/navigation, section framing, panels, buttons, forms, and notices so the product’s major route families can share one design language with contextual variation.

## Steps

1. Inspect the hydrated app shell and shared frontend folders to find the best composition points for reusable shell and component treatments.
2. Add or normalize shared shell/page-container treatments that public and reviewer-oriented routes can both inherit without becoming visually unrelated systems.
3. Create reusable treatments for panels/cards, buttons/links, form controls, labels/help/error states, and notice/status variants using shared files or shared classes/components instead of route-local duplication.
4. Wire the new shared assets so they are importable/composable from existing Angular route surfaces and remain grounded in the current stack.
5. Keep the visual tone sober and institutional, with context-safe variants rather than route-specific reinvention.

## Must-Haves

- [ ] Shared shell and component treatment seams exist in concrete frontend files that later slices can consume directly.
- [ ] Public, intake, auth, and reviewer redesign work can inherit one reusable set of page, panel, action, and form conventions rather than redefining them locally.

## Verification

- `pnpm --dir front-end run build`
- `rg -n "shell|panel|button|form|notice" front-end/src/app front-end/src/styles.css`

## Observability Impact

- Signals added/changed: Shared UI state and failure/notices become inspectable through named shared variants rather than scattered route-local styling.
- How a future agent inspects this: Read `front-end/src/styles.css` and the shared app-shell/component files touched by this task, then confirm adoption via `rg` and build output.
- Failure state exposed: Missing composition seams or route-local drift show up as absent shared assets, missing imports, or compile failures.

## Inputs

- `front-end/src/styles.css` — token layer from T01 that shared treatments must consume
- `front-end/src/app/app.routes.ts` — route map and shell boundary reference
- `front-end/src/app/` — hydrated app shell/layout/component seams to normalize
- `.gsd/milestones/M003/slices/S01/tasks/T01-PLAN.md` — prior task contract establishing the token foundation

## Expected Output

- `front-end/src/styles.css` — updated shared global styles supporting shell/component variants
- `front-end/src/app/` — shared shell/component files or equivalent app-level composition seams
- `.gsd/milestones/M003/slices/S01/tasks/T02-PLAN.md` — executable task contract for the executor
