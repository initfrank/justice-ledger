---
id: T01
parent: S03
milestone: M001
provides:
  - Typed reviewer moderation domain models, separate moderation/publication persistence, and a focused service proof for core-vs-companion boundaries.
key_files:
  - front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
  - front-end/package.json
key_decisions:
  - Store reviewer moderation records and bounded publication candidates under dedicated persistence keys instead of mutating intake core or companion records.
patterns_established:
  - Compose reviewer case detail from intake core plus companion lineage, then overlay moderation/publication records as separate reviewer-owned seams.
observability_surfaces:
  - reviewerModerationService.telemetry signal plus demo localStorage keys justice-ledger.reviewer-moderation and justice-ledger.publication-candidates
duration: 1h
verification_result: passed
completed_at: 2026-03-17T13:33:38-04:00
blocker_discovered: false
---

# T01: Add reviewer moderation domain, persistence, and focused service proof

**Added a typed reviewer moderation service with separate moderation/publication storage and passing focused boundary tests.**

## What Happened

I loaded the existing Angular/Karma intake conventions, then added `reviewer-moderation.model.ts` to define explicit reviewer workflow states, moderation records, composed reviewer case views, queue items, telemetry, and bounded publication-candidate shapes keyed by report id and `JL-...` token lineage.

I implemented `reviewer-moderation.service.ts` under dashboard data-access with a clean dual-mode seam: demo mode reads intake core records from `IntakeService.DEMO_REPORT_STORAGE_KEY`, companion contact/evidence from `IntakeService.DEMO_COMPANION_STORAGE_KEY`, and persists reviewer-owned state to new keys for moderation metadata and publication candidates; configured mode preserves a Supabase branch for separate report, companion, moderation, and publication reads/writes.

I added explicit moderation transitions for `new-intake`, `under-review`, `corroboration-needed`, `ready-for-publication`, `published`, `withheld`, and `removed`, plus service signals for queue loading, selected case, current moderation status, publication readiness, and last action state.

I wrote `reviewer-moderation.service.spec.ts` to prove the reviewer case view composes report core and confidential companions separately, that status transitions persist under the dedicated moderation key, and that publication candidates stay bounded without leaking banned public details into publication or report-core storage.

I also added the named `test:reviewer-moderation` package script for rerunnable slice verification.

## Verification

Passed:
- `cd front-end && pnpm run test:reviewer-moderation`
- `cd front-end && pnpm run test:intake-flow`
- `cd front-end && pnpm run build`

Spec coverage now explicitly proves:
- report-core loading excludes confidential contact/evidence fields
- moderation transitions persist separately from intake report/companion records
- publication candidates persist separately and exclude phone, address, family details, reporter clues, witness identity, confidential-contact blobs, and evidence blobs
- the latest intake core record remains free of moderation/publication-only fields after reviewer actions

Note: the plan’s literal `pnpm --dir ./front-end ...` command form failed in this shell environment because pnpm interpreted the path as a command target. I verified the intended scripts successfully with the equivalent in-worktree form `cd front-end && pnpm run ...`.

## Diagnostics

Future agents can inspect this work by:
- rerunning `cd front-end && pnpm run test:reviewer-moderation`
- checking `ReviewerModerationService.telemetry`
- inspecting demo localStorage keys:
  - `justice-ledger.intake-reports`
  - `justice-ledger.intake-report-companions`
  - `justice-ledger.reviewer-moderation`
  - `justice-ledger.publication-candidates`

Failure modes now surface as focused spec failures for malformed composed case shapes, bad status transitions, or banned-field leakage.

## Deviations

- Used the shell-equivalent `cd front-end && pnpm run ...` commands for verification because the literal `pnpm --dir ./front-end ...` form does not execute correctly in this environment.

## Known Issues

- `ng build` still reports pre-existing Angular budget warnings for the initial bundle and `src/app/intake/features/intake-page/intake-page.component.css`, but the build completes successfully.
- No active TypeScript language server was available in this environment, so verification relied on real Angular test/build execution instead of LSP diagnostics.

## Files Created/Modified

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — added reviewer moderation statuses, queue/detail models, publication candidate types, and telemetry contracts.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — added reviewer queue/detail composition, separate moderation/publication persistence, explicit transitions, and observability signals.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — added focused Jasmine/Karma proof for storage separation, status persistence, and publication redaction boundaries.
- `front-end/package.json` — added the named `test:reviewer-moderation` script.
