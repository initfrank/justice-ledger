---
id: S06
parent: M001
milestone: M001
provides:
  - Runtime-configurable reviewer auth diagnostics plus a repaired routed reviewer moderation regression proof that can be rerun from the current repo.
requires:
  - S03 reviewer moderation workflow surfaces
  - S05 end-to-end publication proof surfaces
affects:
  - R006
  - R007
  - R014
  - R015
key_files:
  - front-end/src/app/core/auth/data-access/auth.service.ts
  - front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - front-end/package.json
key_decisions:
  - Recovered S06 from authoritative task summaries instead of preserving the doctor placeholder because no real slice summary was written at execution time.
  - Treat the named routed reviewer regression command as the authoritative rerun surface for S06 proof because the generic `pnpm test -- --include ...` wrapper is invalid in this Angular CLI setup.
patterns_established:
  - Expose reviewer auth readiness and routed moderation proof through explicit diagnostics/test hooks so later closeout work can cite rerunnable evidence instead of inherited prose.
observability_surfaces:
  - `cd front-end && pnpm run test:reviewer-auth`
  - `cd front-end && pnpm run test:reviewer-moderation`
  - `cd front-end && pnpm run test:end-to-end-publication-proof`
  - `/auth/sign-in` reviewer auth diagnostics banner and routed reviewer DOM/state hooks
verification_result: recovered_from_task_outputs_with_bounded_rerun_confirmation
completed_at: 2026-03-17T16:38:00-04:00
---

# S06: Authenticated reviewer proof hardening

## What Happened

S06 hardened the restricted reviewer path in two steps that are still inspectable in the current repository.

From T01, the slice introduced a runtime-configurable reviewer auth seam and explicit sign-in diagnostics so the real `/auth/sign-in` path could distinguish missing config, client-init failure, invalid credentials, and success without echoing secrets. That work centered on `AuthService`, the sign-in UI, and a focused `test:reviewer-auth` proof surface.

From T02, the slice repaired the routed reviewer moderation regression proof so it drove the real `/dashboard` queue/detail route DOM instead of relying on an invalid `RouterTestingHarness` child-component cast. The resulting `reviewer-workflow.spec.ts` became the named rerun gate for anonymous `/dashboard` redirect behavior, authenticated queue routing, reviewer detail navigation, moderation status changes, and publication feedback.

This summary is partly recovered because the original slice summary was missing. The task summaries are the authoritative source for implementation details, and T03 in S07 re-ran the key surviving reviewer regression/build proof to confirm the recovered narrative still matches the repo.

## Verification

Recovered from authoritative S06 task outputs:
- `cd front-end && pnpm run test:reviewer-auth` — reported passed in `.gsd/milestones/M001/slices/S06/tasks/T01-SUMMARY.md`
- `cd front-end && pnpm run test:end-to-end-publication-proof` — reported passed in both S06 task summaries
- T01/T02 task summaries record successful `cd front-end && pnpm run build`

Re-run during S07/T03 to confirm the current repo still carries the repaired proof surface:
- `cd front-end && pnpm run test:reviewer-moderation` — passed on 2026-03-17 with `TOTAL: 2 SUCCESS`
- `cd front-end && pnpm run build` — passed on 2026-03-17; existing initial bundle budget warning remained (`544.70 kB` vs `500.00 kB`) but did not fail the build
- Live browser check in S07/T03 confirmed anonymous `http://localhost:4200/dashboard` redirects to `http://localhost:4200/auth/sign-in`, and the redirected page source still renders the reviewer sign-in surface (`Welcome back`, Google button, email/password form)

Not re-verified during T03:
- Real reviewer credential success through the live browser was not confirmed in this session. Email submit stayed on `/auth/sign-in` without visible browser diagnostics, so S06’s earlier auth-success claim remains inherited from task outputs rather than re-proved live during closeout.

## Requirement Impact

- R006 gained durable evidence for anonymous `/dashboard` rejection and a maintained restricted sign-in surface; authenticated live browser success was not re-proved in T03.
- R007 and R014 gained durable automated proof through `reviewer-workflow.spec.ts` for reviewer routing, explicit moderation states, and publication feedback.
- R015 gained partial support because the moderation proof and end-to-end-publication-proof command were recovered from authoritative task outputs, but the full durable-record chain was not re-run live in T03.

## Remaining Limits

- This summary is a recovery artifact because the original S06 slice summary never shipped.
- The generic slice-plan command form `pnpm test -- --watch=false --include ...` is still misleading for this repo; the named scripts are the reliable rerun surfaces.
- Live authenticated reviewer success remains bounded by runtime auth/config behavior outside the automated routed proof.

## Files / Proof Surfaces

- `front-end/src/app/core/auth/data-access/auth.service.ts`
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `front-end/package.json`
- `.gsd/milestones/M001/slices/S06/tasks/T01-SUMMARY.md`
- `.gsd/milestones/M001/slices/S06/tasks/T02-SUMMARY.md`
- `.gsd/milestones/M001/slices/S06/tasks/T03-SUMMARY.md`
