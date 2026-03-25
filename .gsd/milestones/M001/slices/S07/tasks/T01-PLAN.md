---
estimated_steps: 5
estimated_files: 8
---

# T01: Rebuild the restricted reviewer workflow and route wiring

**Slice:** S07 — Reviewer workflow regression repair and closeout reconciliation
**Milestone:** M001

## Description

Restore a real reviewer moderation UI inside the existing restricted `/dashboard` surface so the codebase once again has an actual queue/detail workflow instead of template placeholders. This task closes the product gap behind requirements R006, R007, and R014 by keeping `privateGuard` authoritative while replacing the placeholder dashboard child routes and pages with reviewer-specific screens, explicit state distinctions, and a bounded publication approval action. Load the `test` skill before implementation so new/updated specs match the repo’s Angular + Jasmine/Karma conventions.

## Steps

1. Inspect the current dashboard route map, layout shell, and home page implementation to identify exactly which placeholder `home/analytics/settings` routes and navigation elements must be replaced without weakening the top-level `/dashboard` + `privateGuard` boundary.
2. Introduce a reviewer moderation data/model seam in `front-end/src/app/features/dashboard/data-access/` that provides safe fixture-backed case summaries/detail records, explicit moderation states, and actions for selecting a case, changing status, and approving publication.
3. Rewire `dashboard-routing.ts` and the dashboard layout so the restricted area exposes reviewer queue and case-detail routes/navigation instead of generic analytics/settings placeholders, preserving existing shell composition where possible.
4. Convert the current home page into a reviewer queue UI and add `pages/case-detail/` with a detail view that shows case context, distinct state labels, moderation controls, and publication feedback using non-identifying test data and copy.
5. Update or add focused component specs so the queue/detail screens render reviewer workflow states correctly and the task leaves a passing component-level proof surface for the new UI wiring.

## Must-Haves

- [ ] `/dashboard` remains protected by the existing auth boundary; this task must not bypass or weaken `privateGuard`.
- [ ] Reviewer UI replaces template placeholder content with visible queue/detail workflow, explicit allegation/review/corroboration/confirmation-style state distinctions, and publication approval affordances.
- [ ] Any service/model data stays fixture-safe and does not include real reporter/contact secrets or identifying details.
- [ ] Component-level tests are updated to reflect the repaired reviewer surfaces rather than the old generic dashboard placeholders.

## Verification

- `cd front-end && pnpm test -- --watch=false --include src/app/features/dashboard/pages/home/home.component.spec.ts`
- If a dedicated case-detail spec is added, run its targeted Karma include command and confirm queue/detail state labels plus publication controls render as expected.

## Observability Impact

- Signals added/changed: reviewer queue empty/loading/detail states, visible moderation state labels, and publication approval feedback in the restricted UI.
- How a future agent inspects this: open `/dashboard` after auth, inspect the queue/detail screens, and rerun the targeted component specs.
- Failure state exposed: missing reviewer routes, placeholder dashboard copy still rendering, or absent/incorrect status labels and publication controls.

## Inputs

- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — current placeholder child-route map that must be replaced with reviewer routes.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` — current shell/nav content that still advertises generic dashboard pages.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — current placeholder page logic to repurpose into the reviewer queue.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — generic analytics/demo content that should be removed.
- `front-end/src/app/core/guards/auth.guard.ts` — existing restricted-route authority that must remain intact.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — current auth seam used by the restricted dashboard entry.
- `.gsd/milestones/M001/slices/S07/S07-PLAN.md` — slice contract, must-haves, and verification target for this task.

## Expected Output

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — fixture-backed reviewer moderation seam with explicit case states and publication action support.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — reviewer queue/detail child routes replacing template placeholders.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` — reviewer-oriented restricted navigation.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — queue page logic for reviewer case listings and state presentation.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — reviewer moderation queue UI.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — restricted case-detail component with moderation controls.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — reviewer detail template with explicit status/publication feedback.
- `front-end/src/app/features/dashboard/pages/home/home.component.spec.ts` — updated component proof for the repaired reviewer workflow surface.
