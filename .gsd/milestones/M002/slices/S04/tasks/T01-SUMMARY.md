---
id: T01
parent: S04
milestone: M002
provides:
  - Live-only public publication reads with blocked-state telemetry and no silent demo/local fallback
key_files:
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.ts
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts
  - front-end/src/app/features/public-records/models/public-actor-record.model.ts
  - front-end/src/app/features/public-records/public-actor-records.routes.spec.ts
  - .gsd/milestones/M002/slices/S04/S04-PLAN.md
key_decisions:
  - Reused the reviewer-side live-read vocabulary for the public service so routes can render truthful success/blocked states without inventing separate semantics.
patterns_established:
  - Public publication reads must always attempt Supabase publication_candidates and surface blocked diagnostics with fallbackDisabled:true instead of switching to demo/local data.
observability_surfaces:
  - PublicActorRecordsService telemetry, public service spec, public routes spec, and reviewer moderation verification command
duration: 0h 18m
verification_result: passed
completed_at: 2026-03-18 12:49 EDT
blocker_discovered: false
---

# T01: Convert public publication reads to the live Supabase truthfulness contract

**Made public actor reads live-only through Supabase publication_candidates, added blocked/no-fallback telemetry, and proved the contract with service and slice verification.**

## What Happened

I first fixed the slice-plan observability gap by adding an explicit failure-path-oriented verification command for the public service spec so the slice now requires an inspectable blocked-state proof, not only happy-path checks.

Then I refactored `PublicActorRecordsService` so `/actores` and `/actores/:slug` no longer branch to demo/local storage. The main read path now always attempts the live Supabase `publication_candidates` seam, preserves the existing visible-status filtering and actor grouping/slug behavior, and returns bounded public records only.

To make the service truthful for downstream routes, I replaced the old `{ phase, source }` demo/storage telemetry with a reviewer-aligned live-read contract: `source`, `liveReadStatus`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, `message`, and public-safe diagnostic metadata. Missing config, missing client, and read errors now surface as blocked live-read states instead of silently serving demo/local records.

I also updated the public service spec to prove all must-haves: successful live reads from `publication_candidates`, missing-config and missing-client blocking, read-error blocking, no silent fallback, bounded public output, and slug lookup behavior. The first test run exposed compile drift in `public-actor-records.routes.spec.ts`, so I updated that spec’s mocked telemetry shape to the new live-only contract without expanding into T02 route/UI assertions.

## Verification

I ran the targeted T01 public service spec and confirmed it passes with explicit coverage for successful `publication_candidates` reads plus blocked missing-client/config/read-error cases with `fallbackDisabled: true`.

I then ran the slice-level verification checks already relevant at T01: the combined public service/routes spec, the reviewer moderation suite to ensure no regression in the upstream publication contract, and the front-end build.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts` | 0 | ✅ pass | 4.9s |
| 2 | `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` | 0 | ✅ pass | 11.4s |
| 3 | `pnpm --dir front-end run test:reviewer-moderation` | 0 | ✅ pass | 8.8s |
| 4 | `pnpm --dir front-end run build` | 0 | ✅ pass | 6.2s |

## Diagnostics

Inspect `PublicActorRecordsService.telemetry()` for the live-read truthfulness fields: `source`, `liveReadStatus`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, `message`, and `operatorDiagnosticMetadata.redactedCause`.

The fastest regression surface is `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`, which now proves success and blocked states directly. `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` was also updated so mocked route telemetry matches the live-only public contract.

## Deviations

I updated `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` during T01 even though the task plan centered on the service seam. This was a narrow compatibility fix required because the targeted service spec still compiles the route spec, and its old demo-storage telemetry shape no longer matched the public service contract.

## Known Issues

`pnpm --dir front-end run build` still reports pre-existing Angular budget warnings for the initial bundle size and `intake-page.component.css`. They did not block this task and were not changed here.

## Files Created/Modified

- `.gsd/milestones/M002/slices/S04/S04-PLAN.md` — added an explicit failure-path-oriented verification command for the slice.
- `front-end/src/app/features/public-records/models/public-actor-record.model.ts` — added public live-read telemetry/source/phase types aligned with the truthfulness contract.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — removed demo/local main-path fallback and implemented live-only Supabase reads with blocked-state telemetry.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — replaced coverage with live-success, blocked, no-fallback, redaction, grouping, and slug proof.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — updated mocked telemetry shape to compile against the new public live-read contract.
