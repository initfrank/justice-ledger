---
id: T02
parent: S07
milestone: M001
provides:
  - A named routed reviewer regression spec now proves anonymous /dashboard redirects, authenticated queue access, queue-to-detail routing, moderation state changes, and publication feedback via real app route composition.
  - A stable reviewer regression rerun command is available as `pnpm run test:reviewer-moderation` in `front-end/`.
key_files:
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - front-end/package.json
  - front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts
  - front-end/src/app/core/auth/features/auth-sign-up/auth-sign-up.component.spec.ts
key_decisions:
  - Kept `privateGuard` and top-level route composition untouched, stubbing only `AuthService` and `ReviewerModerationService` inside the routed test harness.
  - Fixed the pre-existing auth spec default-import mismatch so the targeted included reviewer spec can compile and run under the shared Karma program.
patterns_established:
  - Use a standalone RouterOutlet host plus `provideRouter(routes)` for Angular routed regression proof when the goal is to exercise real guard and lazy-route composition without network dependencies.
observability_surfaces:
  - `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, `cd front-end && pnpm run test:reviewer-moderation`, and failing assertion names for guard redirect, queue routing, moderation-state feedback, or publication approval regressions.
duration: 1h 10m
verification_result: passed_with_known_blockers
completed_at: 2026-03-17T16:36:00-04:00
blocker_discovered: false
---

# T02: Add routed reviewer regression proof for auth, moderation, and publication feedback

**Added a routed Angular reviewer regression gate and explicit rerun script covering auth redirects, queue/detail routing, moderation transitions, and publication feedback.**

## What Happened

I loaded the `test` skill first, matched the repo’s Angular 21 + Karma standalone-component test conventions from `front-end/package.json` and existing specs, and added `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` as the routed proof surface for S07.

The new spec mounts a standalone RouterOutlet host with `provideRouter(routes)` so it exercises the real `app.routes.ts` composition, including the real `privateGuard`, the lazy `/auth` routes, and the lazy `/dashboard` reviewer workflow routes. I stubbed only the allowed seams: `AuthService` to switch between anonymous and authenticated sessions, and `ReviewerModerationService` to provide deterministic routed reviewer data/state without live Supabase or network usage.

The routed proof covers both required paths:
- anonymous navigation to `/dashboard` redirecting to `/auth/sign-in`
- authenticated navigation to `/dashboard` landing on `/dashboard/queue`, then moving into `/dashboard/cases/:caseId`, asserting explicit workflow states, changing moderation state, disabling/enabling publication approval at the right times, and surfacing publication confirmation feedback

To make reruns explicit for later slices, I added `test:reviewer-moderation` to `front-end/package.json`.

While running the new included spec, Angular/Karma also surfaced a pre-existing repo-wide test harness problem: the auth sign-in and sign-up specs were importing default-export components as named exports. I corrected those imports so the included reviewer spec could compile and run inside the shared Karma program. I also refined the routed test double to use signals so its behavior matched the real reviewer moderation seam closely enough for the UI assertions to prove real routed behavior rather than static rendering.

## Verification

Passed:
- `cd front-end && pnpm run test:reviewer-moderation`
  - Passed with `TOTAL: 2 SUCCESS`
  - Proves:
    - anonymous `/dashboard` access redirects to `/auth/sign-in`
    - authenticated `/dashboard` access lands on `/dashboard/queue`
    - queue content is rendered through real route composition
    - reviewer detail routing works
    - moderation state transitions surface visible feedback
    - bounded publication approval feedback is shown after approval
- `cd front-end && pnpm run build`
  - Passed
  - Existing bundle budget warning remains, but no build failures were introduced by T02

Failed / known verification blocker:
- Slice-plan command as written: `cd front-end && pnpm test -- --watch=false --include src/app/features/dashboard/reviewer-workflow.spec.ts`
  - Still fails in this Angular CLI setup because `pnpm test -- --watch=false ...` forwards a literal extra `--` argument into `ng test`, causing schema validation failure (`Data path "" must NOT have additional properties()`).
  - The dedicated rerun script added in this task avoids that CLI forwarding bug and targets the same spec successfully.
- Live browser check against the running app
  - The browser reached the protected reviewer dashboard instead of redirecting to sign-in because the runtime app is currently booting with an already-authenticated session in this environment.
  - More importantly, the live `/dashboard` UI served by the running app diverges from the repaired fixture-backed reviewer source on disk and attempts to load live Supabase-backed queue data, surfacing: `Failed to load intake reports: Could not find the table 'public.intake_reports' in the schema cache`.
  - Because of that pre-existing runtime divergence, I could not truthfully verify the slice’s intended queue → detail → moderation → publication browser flow in the live app from this task alone.

## Diagnostics

Primary inspection surfaces:
- Routed reviewer proof: `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- Stable rerun command: `cd front-end && pnpm run test:reviewer-moderation`
- Shared route composition under test: `front-end/src/app/app.routes.ts`
- Guard behavior under test: `front-end/src/app/core/guards/auth.guard.ts`

Failure localization:
- If auth redirect regresses, the failing assertion will mention anonymous `/dashboard` redirect to `/auth/sign-in`
- If queue routing regresses, the failing assertion will mention authenticated `/dashboard` → `/dashboard/queue`
- If detail routing/state controls/publication feedback regress, the failing assertion names in `reviewer-workflow.spec.ts` isolate the broken step directly

Runtime blocker inspection:
- Live browser currently shows a different reviewer dashboard variant and Supabase table error on `/dashboard`
- Reproduce with the local app and inspect the resulting queue error state/message if browser verification is needed during T03 reconciliation

## Deviations

- Updated `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts` and `front-end/src/app/core/auth/features/auth-sign-up/auth-sign-up.component.spec.ts` even though they were not listed in the task outputs, because the new included reviewer spec could not compile under Karma until those pre-existing default-export import mistakes were corrected.
- Added the dedicated rerun script because the slice-plan include command is not executable in this repo’s current Angular CLI forwarding setup.

## Known Issues

- The slice-plan command using `pnpm test -- --watch=false --include ...` is invalid for this Angular CLI setup; future reruns should use `cd front-end && pnpm run test:reviewer-moderation` unless the package `test` wrapper is changed.
- Live browser verification is currently blocked by a runtime divergence between the source files on disk and the dashboard behavior actually served in the app session, which is still attempting live Supabase queue reads and failing on missing `public.intake_reports`.

## Files Created/Modified

- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — added routed regression proof for auth redirect, authenticated reviewer routing, queue/detail navigation, moderation-state transitions, and publication approval feedback.
- `front-end/package.json` — added `test:reviewer-moderation` for a stable, named rerun command.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts` — corrected the component import to match its default export so included Karma runs compile.
- `front-end/src/app/core/auth/features/auth-sign-up/auth-sign-up.component.spec.ts` — corrected the component import to match its default export so included Karma runs compile.
- `.gsd/milestones/M001/slices/S07/S07-PLAN.md` — marked T02 complete.
