---
id: T01
parent: S05
milestone: M001
provides:
  - A rerunnable Angular routed proof for the real intake-to-publication storage and route chain.
key_files:
  - front-end/src/app/end-to-end-publication-proof.spec.ts
  - front-end/package.json
  - .gsd/milestones/M001/slices/S05/S05-PLAN.md
key_decisions:
  - Used the real ReviewerModerationService for reviewer-state mutations inside the routed proof after confirming nested `navigateByUrl()` did not safely expose the child case-detail component instance.
patterns_established:
  - For nested Angular routed proofs in this app, assert reviewer/public DOM through RouterTestingHarness but prefer injected services over brittle child-component casts when driving state changes.
observability_surfaces:
  - front-end/src/app/end-to-end-publication-proof.spec.ts plus the four demo localStorage keys and existing route observability panels/status chips
duration: 1h10m
verification_result: passed
completed_at: 2026-03-17 14:31 EDT
blocker_discovered: false
---

# T01: Add an assembled route proof for intake-to-publication flow

**Added a dedicated routed proof that submits through `/intake`, persists through reviewer moderation/publication, and proves `/actores` only exposes bounded publication data.**

## What Happened

Loaded the project test skill, fixed the pre-flight S05 observability gap in the slice plan, then read the existing intake, reviewer, and public route specs plus the real intake/moderation/public-record services to mirror the Angular/Karma patterns already in use.

Created `front-end/src/app/end-to-end-publication-proof.spec.ts` as a full assembled proof. The spec starts with empty localStorage, submits a real intake report through `/intake`, captures the issued `JL-...` token, and verifies that core fields land only in `justice-ledger.intake-reports` while confidential contact and evidence land only in `justice-ledger.intake-report-companions`.

The same spec then opens the real reviewer case route for that token, verifies confidential reviewer-only content is visible there, uses the injected `ReviewerModerationService` to run the canonical moderation update and `savePublicationCandidate()` handoff, and asserts `justice-ledger.reviewer-moderation` and `justice-ledger.publication-candidates` transition in order.

Finally, the proof loads `/actores` and `/actores/:slug`, verifies the published actor appears with Spanish public status labels and bounded summary fields, and proves confidential/reviewer-only strings are absent from the public list/detail DOM.

Added `test:end-to-end-publication-proof` to `front-end/package.json` and iterated once on the harness approach: the first attempt used a nested-route component-instance assumption that failed at runtime, so I switched the reviewer mutation step to the real service while keeping the routed DOM assertions intact.

## Verification

Passed:

- `cd front-end && pnpm run test:end-to-end-publication-proof`
- `cd front-end && pnpm run test:intake-flow`
- `cd front-end && pnpm run test:public-actor-records`
- `cd front-end && pnpm run build`

Observed build output still includes existing budget warnings only:

- initial bundle exceeded the configured 500 kB warning budget
- `src/app/intake/features/intake-page/intake-page.component.css` exceeded its warning budget

These were warnings, not task-blocking failures.

## Diagnostics

Re-run `cd front-end && pnpm run test:end-to-end-publication-proof` to inspect which leg of the chain fails.

The proof exposes failure stage via:

- issued JL token and intake success UI on `/intake`
- direct assertions against `justice-ledger.intake-reports`
- direct assertions against `justice-ledger.intake-report-companions`
- direct assertions against `justice-ledger.reviewer-moderation`
- direct assertions against `justice-ledger.publication-candidates`
- routed DOM/status checks on `/dashboard/cases/:caseToken`, `/actores`, and `/actores/:slug`

If public redaction regresses, the spec fails on explicit absence checks for confidential contact, evidence-only text, and reviewer notes.

## Deviations

Used the real `ReviewerModerationService` to drive reviewer-state mutations instead of direct case-detail form access because the nested `/dashboard/cases/:caseToken` route did not safely expose the child component instance through the harness return value. This preserved the canonical `savePublicationCandidate()` path and avoided the flaky component-cast pattern called out in the task plan.

## Known Issues

- The production build still emits pre-existing size-budget warnings.
- Live browser/UAT proof remains for T03; this task completed only the automated proof and targeted verification required here.

## Files Created/Modified

- `front-end/src/app/end-to-end-publication-proof.spec.ts` — new assembled Angular routed proof for the intake → reviewer → public chain
- `front-end/package.json` — added `test:end-to-end-publication-proof` script
- `.gsd/milestones/M001/slices/S05/S05-PLAN.md` — added the required diagnostic verification line during pre-flight and marked T01 complete
- `.gsd/milestones/M001/slices/S05/tasks/T01-SUMMARY.md` — recorded implementation, verification, and resumption context
