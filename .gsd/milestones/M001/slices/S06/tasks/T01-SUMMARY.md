---
id: T01
parent: S06
milestone: M001
provides:
  - Runtime-configurable reviewer Supabase auth seam with explicit readiness and sign-in diagnostics.
key_files:
  - front-end/src/environments/environment.ts
  - front-end/src/environments/environment.development.ts
  - front-end/src/app/core/services/supabase.service.ts
  - front-end/src/app/core/auth/data-access/auth.service.ts
  - front-end/src/app/core/auth/data-access/auth-diagnostics.ts
  - front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts
  - front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html
  - front-end/src/app/core/auth/data-access/auth.service.spec.ts
  - front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts
  - front-end/package.json
key_decisions:
  - Used a single runtime override seam via window.__JUSTICE_LEDGER_ENV__ with empty checked-in defaults so real reviewer credentials stay outside source control.
patterns_established:
  - Auth surfaces expose readiness/outcome diagnostics through AuthService signals and sign-in UI test ids instead of generic null-client failures.
observability_surfaces:
  - /auth/sign-in diagnostics banner and error test ids, AuthService reviewerAuthDiagnostics signal, focused reviewer auth test script.
duration: 1h20m
verification_result: passed
completed_at: 2026-03-17T15:00:00-04:00
blocker_discovered: false
---

# T01: Add runtime-configurable reviewer auth readiness and sign-in diagnostics

**Added a runtime reviewer auth config seam plus explicit missing-config/invalid-credentials diagnostics on the real sign-in path.**

## What Happened

I first fixed the slice-plan observability gap by adding an explicit auth diagnostic verification step to `.gsd/milestones/M001/slices/S06/S06-PLAN.md`.

In the frontend, I replaced the checked-in `YOUR-*` placeholder expectation with a runtime-safe seam in `front-end/src/environments/environment.ts` and `front-end/src/environments/environment.development.ts`. Both env files now keep safe empty defaults and read non-committed values from `window.__JUSTICE_LEDGER_ENV__` using `JL_SUPABASE_URL`, `JL_SUPABASE_ANON_KEY`, and optional `JL_BASE_URL`.

I added `front-end/src/app/core/auth/data-access/auth-diagnostics.ts` to centralize reviewer auth readiness/outcome states and redacted user-facing messages. `SupabaseService` now reports `configured`, `missing-config`, or `client-error` readiness while preserving null-client behavior when configuration is absent. `AuthService` now exposes a `reviewerAuthDiagnostics` signal and maps sign-in attempts to deterministic `missing-config`, `client-error`, `invalid-credentials`, or `success` outcomes without leaking secrets.

On the real `/auth/sign-in` UI, I preserved the existing path and added a visible diagnostics banner plus explicit error surface test ids. Invalid credentials now show a deterministic reviewer-facing error, missing config shows an unconfigured state before any attempt, and successful sign-in still routes to `/dashboard`.

I also added focused auth specs and a `pnpm run test:reviewer-auth` script. I updated the older reviewer workflow spec only enough to satisfy the new AuthService diagnostics contract; its remaining routed-detail failure is still the pre-existing T02 problem already called out in the slice plan.

## Verification

Passed:
- `cd front-end && pnpm run build`
- `cd front-end && pnpm run test:reviewer-auth`
- `cd front-end && pnpm run test:end-to-end-publication-proof`

Observed/partial slice-level status:
- `cd front-end && pnpm run test:reviewer-moderation` still fails on the existing routed reviewer detail test assumption (`reviewer-workflow.spec.ts` reading `moderationForm` from `RouterTestingHarness.navigateByUrl()`), which matches the planned T02 repair scope rather than this task’s auth seam.

Concrete auth proof covered by `test:reviewer-auth`:
- anonymous `/dashboard` still redirects to `/auth/sign-in`
- missing-config auth state is visible and test-readable
- invalid credentials map to explicit reviewer-facing diagnostics without echoing the entered password
- successful sign-in still navigates to `/dashboard`

## Diagnostics

Future agents can inspect reviewer auth state via:
- `front-end/src/app/core/auth/data-access/auth.service.ts` → `reviewerAuthDiagnostics`
- `/auth/sign-in` → `[data-testid="reviewer-auth-diagnostics"]`
- `/auth/sign-in` → `[data-testid="reviewer-auth-error"]`
- `cd front-end && pnpm run test:reviewer-auth`

Runtime configuration expectations:
- `window.__JUSTICE_LEDGER_ENV__.JL_SUPABASE_URL`
- `window.__JUSTICE_LEDGER_ENV__.JL_SUPABASE_ANON_KEY`
- optional `window.__JUSTICE_LEDGER_ENV__.JL_BASE_URL`

## Deviations

None.

## Known Issues

- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` still contains the routed-detail component-handle assumption that causes `pnpm run test:reviewer-moderation` to fail. That is the explicit T02 task and was not broadened here beyond compatibility updates for the new auth diagnostics contract.

## Files Created/Modified

- `.gsd/milestones/M001/slices/S06/S06-PLAN.md` — added an explicit auth diagnostic verification step and marked T01 done.
- `front-end/src/environments/environment.ts` — switched production env to runtime-driven, nonfunctional checked-in auth defaults.
- `front-end/src/environments/environment.development.ts` — switched development env to the same runtime-driven auth seam.
- `front-end/src/app/core/auth/data-access/auth-diagnostics.ts` — added reviewer auth readiness/outcome types and redacted messages.
- `front-end/src/app/core/services/supabase.service.ts` — added reviewer auth readiness reporting and safe client-init failure handling.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — added diagnostic signal updates for missing config, client init failure, invalid credentials, and success.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts` — surfaced auth diagnostics and deterministic submit/error behavior on the real sign-in path.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html` — added visible reviewer auth diagnostics and explicit error test ids.
- `front-end/src/app/core/auth/data-access/auth.service.spec.ts` — added focused service coverage for missing-config and invalid-credentials diagnostics.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts` — added focused UI coverage for diagnostic rendering, invalid credentials, and success navigation.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — updated the AuthService test double to satisfy the new diagnostics contract while leaving the routed-detail failure for T02.
- `front-end/package.json` — added `test:reviewer-auth` focused verification script.
