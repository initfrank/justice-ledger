---
id: T01
parent: S04
milestone: M001
provides:
  - Bounded public actor read models and a read-only grouping service derived only from publication candidates.
key_files:
  - front-end/src/app/features/public-records/models/public-actor-record.model.ts
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.ts
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts
  - front-end/package.json
key_decisions:
  - Public actor visibility is limited to publication candidates in ready-for-publication and published states, preserving explicit Spanish status metadata on each rollup entry.
patterns_established:
  - Public records must mirror the S03 storage seam by reading only the publication-candidates store/table, then normalize actor identity and redact by construction rather than post-filtering confidential fields.
observability_surfaces:
  - PublicActorRecordsService telemetry signal, demo storage key justice-ledger.publication-candidates, and the focused spec at src/app/features/public-records/data-access/public-actor-records.service.spec.ts
duration: 1h
verification_result: passed
completed_at: 2026-03-17T14:05:00-04:00
blocker_discovered: false
---

# T01: Define the bounded public actor read model and rollup proof

**Added a bounded public-actor read model, a publication-candidate-only grouping service, and focused redaction tests with an isolated test script.**

## What Happened

Created `features/public-records` and defined list/detail/rollup contracts that only expose bounded `PublicationCandidateRecord` fields plus explicit visible status metadata.

Implemented `PublicActorRecordsService` as a read-only service that mirrors the S03 Supabase/demo-storage seam, filters to `ready-for-publication` and `published`, normalizes actor identity across accent/case differences, groups repeated accusations into one actor record, generates stable slugs, and exposes deterministic telemetry and snapshot signals for empty/error/downstream UI states.

Added a focused Jasmine spec that proves same-actor candidates collapse into one rollup, status labels remain explicit and Spanish, withheld candidates stay out of the public set, and banned fields never appear in either the returned model or serialized fixture output.

Added `test:public-actor-records` to `front-end/package.json` so later tasks can run this spec without depending on the flaky reviewer routed suite.

## Verification

Passed:

- `pnpm --dir front-end run test:public-actor-records`
- `pnpm --dir front-end exec ng test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --browsers ChromeHeadless`

Also inspected the spec expectations to confirm they would fail if grouping stopped working or if phone/address/family/contact/evidence/raw narrative/reporter clue/witness fields entered the public payload.

Note: the literal slice-plan command shape `pnpm --dir front-end test -- --watch=false --include ... --browsers ChromeHeadless` currently fails before Karma runs because Angular receives an extra `--` argument through the package script wrapper (`Schema validation failed ... additional properties()`). The dedicated script added in this task is the stable isolated verification path for T01.

## Diagnostics

Inspect later via:

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`
- demo storage key `justice-ledger.publication-candidates`
- service telemetry: `phase`, `source`, `visibleCandidateCount`, `actorCount`, and `message`

Failures now surface as one focused spec for grouping/slugging/visibility/redaction regressions instead of first appearing in UI wiring.

## Deviations

Added a dedicated `test:public-actor-records` package script because the generic `pnpm test -- --watch=false ...` wrapper shape is not stable in this workspace.

## Known Issues

The generic `pnpm --dir front-end test -- --watch=false ...` invocation pattern used in the written plan is currently incompatible with this Angular CLI script wrapper and fails schema validation before test execution; downstream tasks should prefer `pnpm --dir front-end run test:public-actor-records` or `pnpm --dir front-end exec ng test ...` until the shared wrapper is cleaned up.

## Files Created/Modified

- `front-end/src/app/features/public-records/models/public-actor-record.model.ts` — bounded public actor list/detail/rollup contracts and status-display helper types.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — read-only public records service with storage-seam parity, visibility filtering, slugging, grouping, and telemetry.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — focused proof for grouping, ordering, status-label retention, and redaction boundaries.
- `front-end/package.json` — isolated `test:public-actor-records` script for stable targeted verification.
