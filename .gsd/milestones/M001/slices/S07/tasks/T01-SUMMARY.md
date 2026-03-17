---
id: T01
parent: S07
milestone: M001
provides:
  - Restricted reviewer queue/detail workflow replaces placeholder dashboard child routes behind the existing privateGuard boundary.
  - Fixture-backed moderation seam exposes explicit states, case selection, status changes, and bounded publication approval feedback.
key_files:
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts
  - front-end/src/app/features/dashboard/data-access/dashboard-routing.ts
  - front-end/src/app/features/dashboard/layout/dashboard-layout.component.html
  - front-end/src/app/features/dashboard/pages/home/home.component.ts
  - front-end/src/app/features/dashboard/pages/home/home.component.html
  - front-end/src/app/features/dashboard/pages/home/home.component.spec.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.spec.ts
key_decisions:
  - Kept /dashboard protected only by the existing app.routes privateGuard and limited this task to replacing child-route content/wiring inside the protected shell.
  - Introduced a local fixture-backed ReviewerModerationService as the runtime seam so queue/detail UI can behave like a real workflow without injecting unsafe or identifying data.
patterns_established:
  - Use reviewer-specific dashboard child routes (/dashboard/queue and /dashboard/cases/:caseId) with standalone components backed by a shared moderation service for queue/detail state continuity.
observability_surfaces:
  - Reviewer queue loading/empty states, visible moderation state badges, detail-view publication feedback banner, and targeted Angular component specs.
duration: 1h
verification_result: passed_with_known_blockers
completed_at: 2026-03-17T16:31:00-04:00
blocker_discovered: false
---

# T01: Rebuild the restricted reviewer workflow and route wiring

**Replaced placeholder dashboard pages with a protected reviewer queue/detail workflow backed by explicit moderation states and bounded publication approval feedback.**

## What Happened

I replaced the placeholder dashboard child routes (`home`, `analytics`, `settings`) with reviewer-specific routing under the existing `/dashboard` shell, keeping the top-level `privateGuard` wiring in `front-end/src/app/app.routes.ts` untouched. The dashboard navigation and header copy now describe a restricted reviewer workspace instead of a generic admin template.

I added `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` as a fixture-backed runtime seam with de-identified case records, explicit moderation states (`allegation-intake`, `review-in-progress`, `corroboration-needed`, `confirmation-ready`, `approved-for-publication`), queue counting, case selection, state transitions, and bounded publication approval feedback.

I repurposed `pages/home/` into a reviewer queue UI that surfaces workflow-state counts, queue cards, and links into detail views. I also added `pages/case-detail/` with case context, evidence checklist, reviewer notes, moderation controls, publication window messaging, and an approval action that records visible feedback.

I updated the home component spec to assert the repaired reviewer queue surface and added a dedicated case-detail component spec to cover explicit state rendering plus publication approval feedback.

## Verification

Verified successfully:
- `cd front-end && pnpm run build`
  - Passed. Angular build completed successfully. Existing bundle-size warning remained, but no compile failures were introduced by T01.

Attempted but blocked by pre-existing unrelated test debt:
- Task-plan command: `cd front-end && pnpm test -- --watch=false --include src/app/features/dashboard/pages/home/home.component.spec.ts`
  - Failed before running the targeted spec because this repo’s Angular CLI rejects the doubled `--` invocation form with schema validation.
- Fallback direct runner: `cd front-end && pnpm exec ng test --watch=false --include src/app/features/dashboard/pages/home/home.component.spec.ts`
- Fallback direct runner: `cd front-end && pnpm exec ng test --watch=false --include src/app/features/dashboard/pages/case-detail/case-detail.component.spec.ts`
  - Both fallback commands were blocked by pre-existing auth spec import errors in:
    - `src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts`
    - `src/app/core/auth/features/auth-sign-up/auth-sign-up.component.spec.ts`
  - Those specs import default-export components as named exports, causing TS2614 before the targeted reviewer specs execute.

Observable T01 proof in the built app/code:
- `/dashboard` child routing now redirects to `/dashboard/queue`.
- Reviewer queue/detail UI exposes visible workflow-state labels and bounded publication approval feedback.
- No changes weakened `privateGuard` or the top-level restricted route boundary.

## Diagnostics

Future agents can inspect T01 via:
- Reviewer routing: `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts`
- Reviewer queue UI: `front-end/src/app/features/dashboard/pages/home/home.component.html`
- Reviewer detail UI: `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
- Runtime seam/state transitions: `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
- Component proof surfaces:
  - `front-end/src/app/features/dashboard/pages/home/home.component.spec.ts`
  - `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.spec.ts`
- Current external test blocker:
  - `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts`
  - `front-end/src/app/core/auth/features/auth-sign-up/auth-sign-up.component.spec.ts`

## Deviations

- Added `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.spec.ts` even though only the home spec was explicitly listed in expected outputs, because the task plan’s verification section allowed a dedicated case-detail spec and the detail route introduced non-trivial reviewer controls worth proving.

## Known Issues

- The task-plan test command format (`pnpm test -- --watch=false --include ...`) is not accepted by this Angular CLI setup; it fails schema validation before running specs.
- Even with the valid direct `ng test --include` form, unrelated pre-existing auth specs currently fail compilation because they import default-export components as named exports. That issue is outside the reviewer workflow files touched for T01 and prevents targeted reviewer specs from executing until corrected.

## Files Created/Modified

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — added fixture-backed reviewer case models, explicit moderation states, queue counts, selection, status updates, and publication approval feedback.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — replaced placeholder dashboard child routes with reviewer queue and case-detail routes.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` — rewrote shell navigation and copy for the restricted reviewer workspace.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — converted the old dashboard home page into reviewer queue logic backed by the moderation service.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — replaced generic analytics placeholder content with reviewer queue cards, state counts, and detail links.
- `front-end/src/app/features/dashboard/pages/home/home.component.spec.ts` — updated the component proof to assert reviewer workflow content and corrected its import to match the component’s default export.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — added the restricted reviewer detail component with moderation state transitions and publication approval action.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — added the reviewer detail template with explicit state labels, evidence context, and publication feedback.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.css` — added the case-detail stylesheet placeholder for the new standalone component.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.spec.ts` — added focused component proof for detail rendering and approval feedback.
