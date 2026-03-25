---
id: T02
parent: S06
milestone: M001
provides:
  - Repaired routed reviewer moderation proof that exercises the real case-detail route through shipped DOM and observability hooks.
key_files:
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - .gsd/milestones/M001/slices/S06/S06-PLAN.md
  - .gsd/milestones/M001/slices/S06/tasks/T02-SUMMARY.md
  - .gsd/KNOWLEDGE.md
  - .gsd/STATE.md
key_decisions:
  - Anchored the reviewer moderation regression proof to routed DOM controls and service spies instead of assuming RouterTestingHarness returns the child case-detail component instance.
patterns_established:
  - For nested reviewer dashboard routes, prefer `harness.routeNativeElement` plus shipped `data-testid` hooks and form controls to drive moderation/publication flows.
observability_surfaces:
  - `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, `[data-testid="case-detail-status"]`, `[data-testid="case-detail-feedback"]`, `[data-testid="case-detail-observability"]`, `cd front-end && pnpm run test:reviewer-moderation`
duration: 0h35m
verification_result: passed
completed_at: 2026-03-17T15:05:00-04:00
blocker_discovered: false
---

# T02: Repair the routed reviewer moderation proof around the real case-detail surface

**Repaired the reviewer moderation regression proof to drive the real routed case-detail DOM and observability seams instead of an invalid child-component cast.**

## What Happened

I first reproduced the failure in `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` and confirmed the broken assumption matched the task plan exactly: the routed detail test was treating `RouterTestingHarness.navigateByUrl('/dashboard/cases/...')` as if it returned the concrete case-detail component instance with `moderationForm` and `publicationForm`.

After comparing that flow with the safer routed proof style already used in `front-end/src/app/end-to-end-publication-proof.spec.ts`, I repaired only the failing reviewer test. The routed queue/detail coverage stayed intact, but the moderation/publication action proof now works through the shipped route DOM instead of a synthetic cast.

The updated test:
- navigates to the real `/dashboard/cases/:caseToken` route,
- waits for the route to stabilize,
- fills the actual moderation and publication form controls via `formcontrolname` selectors on `harness.routeNativeElement`,
- submits through the real save buttons,
- verifies the canonical `ReviewerModerationService` spy calls, and
- asserts the shipped observability hooks for status, feedback, and telemetry (`case-detail-status`, `case-detail-feedback`, `case-detail-observability`).

I did not change runtime product behavior. The fix is limited to the regression proof and a knowledge note for future routed Angular specs in this worktree.

## Verification

Passed:
- `cd front-end && pnpm run test:reviewer-moderation`
- `cd front-end && pnpm run test:end-to-end-publication-proof`
- `cd front-end && pnpm run build`

Concrete reviewer proof coverage now includes:
- anonymous `/dashboard` redirect behavior,
- authenticated reviewer queue rendering,
- navigation into the real routed case-detail view,
- moderation status save through the real routed form,
- publication-summary save through the real routed form,
- visible feedback and telemetry assertions via `data-testid` hooks.

## Diagnostics

Future agents can inspect the repaired proof via:
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `cd front-end && pnpm run test:reviewer-moderation`
- routed case-detail DOM hooks:
  - `[data-testid="case-detail-status"]`
  - `[data-testid="case-detail-feedback"]`
  - `[data-testid="case-detail-observability"]`

If this proof fails again, the failing assertion should now localize the regression to one of four routed phases: route load, moderation form submission, publication-summary submission, or observability rendering.

## Deviations

None.

## Known Issues

- `cd front-end && pnpm run build` still reports the pre-existing bundle budget warnings for the overall app and intake page stylesheet, but the build succeeds and this task did not change those surfaces.
- Live browser verification with real reviewer credentials remains T03 scope.

## Files Created/Modified

- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — replaced the brittle routed child-component cast with DOM-driven routed moderation/publication interactions and observability assertions.
- `.gsd/KNOWLEDGE.md` — recorded the RouterTestingHarness nested-route gotcha and the stable routed DOM proof pattern for this worktree.
- `.gsd/milestones/M001/slices/S06/S06-PLAN.md` — marked T02 complete.
- `.gsd/milestones/M001/slices/S06/tasks/T02-SUMMARY.md` — recorded implementation, verification, diagnostics, and remaining scope.
- `.gsd/STATE.md` — advanced the slice execution state to the next task.
