---
estimated_steps: 5
estimated_files: 6
---

# T02: Add routed reviewer regression proof for auth, moderation, and publication feedback

**Slice:** S07 — Reviewer workflow regression repair and closeout reconciliation
**Milestone:** M001

## Description

Repair the missing routed reviewer regression proof so future work has a named, rerunnable test surface that catches the exact regressions S07 is meant to close: broken `/dashboard` auth redirects, missing reviewer queue/detail routing, collapsed moderation states, and lost publication feedback. Load the `test` skill before implementation to match existing Angular/Karma patterns; if the spec becomes unexpectedly brittle, consult the `debug-like-expert` skill for diagnosis without broadening scope or weakening the real route guard.

## Steps

1. Detect the repo’s Angular/Karma testing conventions from `front-end/package.json` and existing component specs, then decide the exact filename/location and helper pattern for a routed reviewer regression spec.
2. Add `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` covering anonymous navigation to `/dashboard` redirecting to `/auth/sign-in`, authenticated access landing on the reviewer queue, queue-to-detail navigation, visible state transition controls, and publication approval feedback.
3. Stub or fake `AuthService` and the reviewer moderation seam inside the test harness so the spec exercises real route composition and UI behavior without weakening `privateGuard` or relying on live Supabase/network state.
4. Add or update a focused package script only if it materially improves rerun clarity, keeping the named spec easy for future agents to execute as the reviewer regression gate.
5. Run the targeted spec, fix only the test or wiring issues it exposes, and ensure the final assertions fail for the intended regressions and pass for the repaired workflow.

## Must-Haves

- [ ] The routed spec must prove the real guard behavior: anonymous `/dashboard` access redirects away, authenticated access reaches the reviewer workflow.
- [ ] The test covers queue, detail, state distinction, and publication feedback rather than only component creation.
- [ ] Test doubles are limited to auth/moderation seams; they must not bypass actual app routing composition.
- [ ] The resulting command to rerun reviewer moderation proof is explicit and stable for later slices or closeout verification.

## Verification

- `cd front-end && pnpm test -- --watch=false --include src/app/features/dashboard/reviewer-workflow.spec.ts`
- If a dedicated script is added, run `cd front-end && pnpm run test:reviewer-moderation` and confirm it targets the same routed proof.

## Observability Impact

- Signals added/changed: named regression test assertions for guard redirects, reviewer route activation, moderation state changes, and publication confirmation.
- How a future agent inspects this: rerun the dedicated include command or package script and inspect the failing assertion names to localize the regression.
- Failure state exposed: auth redirect mismatch, route activation failure, missing case-detail navigation, or lost publication/status UI behavior.

## Inputs

- `front-end/package.json` — existing test commands and Angular/Karma conventions.
- `front-end/src/app/app.routes.ts` — top-level route composition the spec must exercise.
- `front-end/src/app/core/guards/auth.guard.ts` — authoritative guard behavior that must be proven, not bypassed.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — auth seam to stub in the test harness.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — moderation seam introduced by T01 for test doubles.
- `.gsd/milestones/M001/slices/S07/tasks/T01-PLAN.md` — required reviewer route/UI contract produced by the prior task.

## Expected Output

- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — routed regression proof covering guard redirects, authenticated reviewer workflow access, queue/detail navigation, state distinction, and publication feedback.
- `front-end/package.json` — optional explicit rerun script if added to stabilize future verification.
- `front-end/src/app/app.routes.ts` — only minimal adjustments needed so the routed spec can exercise the repaired reviewer workflow composition.
