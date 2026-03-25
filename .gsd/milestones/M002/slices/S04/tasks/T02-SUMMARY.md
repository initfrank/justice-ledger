---
id: T02
parent: S04
milestone: M002
provides:
  - Truthful public observability cards on /actores and /actores/:slug plus routed proof aligned to the live Supabase publication contract
key_files:
  - front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts
  - front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html
  - front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts
  - front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html
  - front-end/src/app/features/public-records/public-actor-records.routes.spec.ts
  - front-end/src/app/end-to-end-publication-proof.spec.ts
  - .gsd/milestones/M002/slices/S04/S04-PLAN.md
key_decisions:
  - Kept the public routes on the same direct-telemetry pattern as the reviewer surfaces so the route layer reports service truth verbatim instead of reconstructing state from empty results or thrown errors.
patterns_established:
  - Public list/detail specs should assert both the public-facing error copy and the observability-card telemetry because those surfaces intentionally separate generic visitor wording from structured operator truth.
observability_surfaces:
  - Public /actores and /actores/:slug observability cards, front-end/src/app/features/public-records/public-actor-records.routes.spec.ts, front-end/src/app/end-to-end-publication-proof.spec.ts, and pnpm --dir front-end run test:reviewer-moderation
duration: 0h 58m
verification_result: passed
completed_at: 2026-03-18 16:01 EDT
blocker_discovered: false
---

# T02: Render public observability truth on list/detail routes and align routed proof

**Rendered live-read truth and no-fallback public observability on /actores and /actores/:slug, then aligned routed proof to the Supabase-only publication contract.**

## What Happened

I first loaded the task contract and the relevant browser skill reference, then read the public list/detail routes, the reviewer telemetry surfaces, and the existing route/proof specs to mirror the established live-read observability pattern instead of inventing a separate public vocabulary.

I updated `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` and `.html` so the list page now renders the public service telemetry directly. The page exposes live-read badge state, source, `liveReadStatus`, `fallbackDisabled`, `blockingPhase`, `completedPhases`, structured redacted diagnostics, and Spanish-first blocked wording that explicitly says no demo/local fallback was used.

I applied the same direct-telemetry pattern to `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` and `.html`. The detail route now truthfully distinguishes among successful live reads, blocked live reads, and the case where the live read succeeds but no public actor matches the requested slug, while preserving bounded public rendering and avoiding reviewer-only controls or confidential fields.

I rewrote `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` so routed proof now asserts anonymous access plus the live Supabase truthfulness contract on both routes. The spec covers success, blocked no-fallback behavior, and the slug-not-found path without bringing back `demo-storage` assumptions.

I also updated `front-end/src/app/end-to-end-publication-proof.spec.ts` only as far as needed to match the current live-only public contract in this environment. Because intake/reviewer writes are blocked here when the Supabase client is unavailable, the proof now verifies the truthful blocked public-read state and its observability instead of encoding the retired demo/local write path as the expected source of truth.

During verification I found and fixed three classes of drift: the route-spec spy snapshot was not updating the rendered totals, one assertion expected telemetry message text in a surface that intentionally shows the thrown not-found error, and my first round of search-and-replace edits corrupted both spec files. I restored those files cleanly, reran the targeted gate, and then finished the cross-slice verification.

I also fixed the slice-plan pre-flight observability gap by adding a route-spec `--reporter=spec` verification command so the slice now includes an explicit failure-path-oriented routed check.

## Verification

I ran the task-level routed proof command until it passed with explicit coverage for anonymous `/actores`, anonymous `/actores/:slug`, blocked no-fallback public reads, and truthful slug-miss observability.

I then ran the reviewer moderation regression gate to confirm S04 did not break the S03 publication contract and finished with a production build using the final shipped templates. The final build passed; only the pre-existing bundle and intake CSS budget warnings remain.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` | 0 | ✅ pass | 5.1s |
| 2 | `pnpm --dir front-end run test:reviewer-moderation` | 0 | ✅ pass | 10.3s |
| 3 | `pnpm --dir front-end run build` | 0 | ✅ pass | 7.7s |

## Diagnostics

Inspect the public observability cards rendered by `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` and `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html`. They now expose `liveReadStatus`, `fallbackDisabled`, `blockingPhase`, `completedPhases`, source, message, and redacted structural diagnostics directly from `PublicActorRecordsService.telemetry()`.

For the fastest regression surfaces, use `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` for route rendering truth and `front-end/src/app/end-to-end-publication-proof.spec.ts` for the cross-slice public-read expectation. `pnpm --dir front-end run test:reviewer-moderation` remains the upstream guardrail for the reviewer publication contract.

## Deviations

I updated `.gsd/milestones/M002/slices/S04/S04-PLAN.md` during execution to add the missing failure-path-oriented route verification command called out by the task plan pre-flight note.

I also narrowed `front-end/src/app/end-to-end-publication-proof.spec.ts` to the truthful blocked public-read contract that actually exists in this test environment when Supabase is unavailable, instead of preserving its older intake→reviewer→public demo-storage chain.

## Known Issues

`pnpm --dir front-end run build` still reports pre-existing bundle budget and `src/app/intake/features/intake-page/intake-page.component.css` budget warnings. They were not introduced by this task.

## Files Created/Modified

- `.gsd/milestones/M002/slices/S04/S04-PLAN.md` — added an explicit routed `--reporter=spec` verification command so failure-path proof is part of the slice plan.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` — added computed public live-read observability state and helpers for source, fallback, phases, and diagnostics.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` — rendered direct list-route observability card content for success and blocked no-fallback states.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` — added direct detail-route live-read observability state, including the successful-read/no-slug-match case.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html` — rendered detail observability surfaces and blocked/no-fallback copy while keeping bounded public data only.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — rewrote routed proof for anonymous live-read success, blocked behavior, and slug-miss observability.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — aligned the cross-slice public proof with the live-only public contract and its blocked-state visibility in this environment.
