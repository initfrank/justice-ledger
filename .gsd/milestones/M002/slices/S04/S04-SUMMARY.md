---
id: S04
parent: M002
milestone: M002
provides:
  - Public /actores list and /actores/:slug detail routes now read bounded publication data through the live Supabase publication_candidates seam, expose truthful public observability, and fail visibly with fallback disabled when the live read is blocked.
requires:
  - slice: S03
    provides: Reload-stable live publication_candidates persistence and the reviewer telemetry vocabulary that S04 reuses for public read truthfulness.
affects:
  - S05
key_files:
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.ts
  - front-end/src/app/features/public-records/models/public-actor-record.model.ts
  - front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts
  - front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html
  - front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts
  - front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html
  - front-end/src/app/features/public-records/public-actor-records.routes.spec.ts
  - front-end/src/app/end-to-end-publication-proof.spec.ts
key_decisions:
  - Reuse the reviewer-side live-read telemetry vocabulary on the public publication seam so public routes report service truth directly instead of inventing separate semantics.
  - Treat Supabase publication_candidates as the only authoritative main-path public read source and surface blocked/no-fallback states instead of demo/local fallback.
patterns_established:
  - Public publication list/detail routes should render service telemetry directly on both success and failure branches, including fallbackDisabled, blockingPhase, completedPhases, source, and redacted diagnostics.
  - Public route specs should assert both generic visitor-facing copy and the observability-card telemetry because public UX intentionally separates safe public messaging from operator-meaningful truth signals.
observability_surfaces:
  - PublicActorRecordsService.telemetry()
  - public list/detail observability cards on /actores and /actores/:slug
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts
  - front-end/src/app/features/public-records/public-actor-records.routes.spec.ts
  - front-end/src/app/end-to-end-publication-proof.spec.ts
  - pnpm --dir front-end run test:reviewer-moderation
drill_down_paths:
  - .gsd/milestones/M002/slices/S04/tasks/T01-SUMMARY.md
  - .gsd/milestones/M002/slices/S04/tasks/T02-SUMMARY.md
duration: 1h 16m
verification_result: passed
completed_at: 2026-03-18 16:02 EDT
---

# S04: Public live-read publication surface

**Shipped a truthful public publication surface: `/actores` and `/actores/:slug` now read bounded actor data from live Supabase publication rows, expose direct observability for source/status/blocking, and visibly refuse silent demo/local fallback.**

## What Happened

S04 finished the public half of M002’s live-path truthfulness work by moving the public actor surface onto the same honest contract already established for intake and reviewer flows.

At the service seam, `PublicActorRecordsService` was refactored so the main public read path always attempts Supabase `publication_candidates` and no longer treats demo/local records as an authoritative fallback. Successful reads still preserve the existing bounded public shape — grouped actor rollups, slug behavior, visible-status filtering, and public-safe fields only — but the service now reports reviewer-aligned live-read telemetry: `source`, `liveReadStatus`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, `message`, and redacted operator diagnostics.

That telemetry was then threaded directly into the public list and detail routes instead of being re-derived from empty data or generic thrown errors. `/actores` and `/actores/:slug` now render explicit observability cards that show whether the page is reading live Supabase data, which phase blocked if not, whether fallback is disabled, and public-safe structural diagnostics. The public copy stays Spanish-first and generic for visitors, but it now explicitly says that no demo/local fallback was used when the live read is blocked.

The detail route also now distinguishes among three important public states that future slices need to preserve: a successful live read with a matched slug, a blocked live read, and a successful live read where no bounded public actor matches the requested slug. That keeps the route truthful without leaking internal reviewer context.

Route and proof specs were realigned to the new contract. The public route spec now asserts anonymous access plus observability truth on both success and blocked branches, and `end-to-end-publication-proof.spec.ts` no longer codifies retired `demo-storage` assumptions for public truth. In the current test environment, where the Supabase client is unavailable, the proof now intentionally verifies the blocked/no-fallback public contract instead of pretending the public path should still succeed on local demo data.

This slice also tightened the slice plan itself by adding explicit failure-path-oriented verification commands so the closeout bar includes inspectable blocked-state proof, not just happy-path success.

## Verification

Ran all slice-level verification commands from the plan and confirmed the assembled public surface holds without regressing the S03 reviewer publication contract.

- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` ✅
- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` ✅
- `pnpm --dir front-end run test:reviewer-moderation` ✅
- `pnpm --dir front-end run build` ✅

Additional plan-listed `--reporter=spec` commands fail at the Angular CLI layer because `ng test` in this workspace does not accept a `--reporter` argument (`Error: Unknown argument: reporter`). This is a verification-command drift issue in the plan, not a product failure; the equivalent targeted specs passed without that unsupported flag.

Observability was also confirmed artifact-side by reading the public service and templates after verification: the list/detail observability cards render `liveReadStatus`, `fallbackDisabled`, `blockingPhase`, `completedPhases`, source, and redacted diagnostics directly from `PublicActorRecordsService.telemetry()`.

## New Requirements Surfaced

- None.

## Deviations

- The slice plan’s added `--reporter=spec` verification commands are not runnable in this Angular workspace because `ng test` rejects the `--reporter` flag. Closeout used the same targeted specs without that unsupported argument.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` was narrowed to the truthful blocked public-read contract that exists when Supabase is unavailable in the test environment, rather than preserving the older demo-storage public expectation.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` needed a compatibility update during T01 because the service contract changed before route/UI assertions were fully completed in T02.

## Known Limitations

- S04 proves the public service and routed public surfaces against the live-only contract, but it does not by itself prove a real published actor is visible from an end-to-end live intake → moderation → publication flow. That remains S05.
- The current proof environment still exercises the blocked public branch when the Supabase client is unavailable; successful live-runtime publication visibility still needs the assembled live-path walkthrough in S05.
- `pnpm --dir front-end run build` still emits pre-existing bundle budget and `src/app/intake/features/intake-page/intake-page.component.css` budget warnings.

## Follow-ups

- Update the S04 plan verification commands to remove or replace unsupported `--reporter=spec` usage so future closeouts do not hit false command failures.
- Use the new public observability cards and route specs as the public assertion surface in S05’s assembled live-loop proof.
- In S05, prove the success branch with a real published `publication_candidates` row visible on `/actores` and `/actores/:slug`, not only the blocked branch.

## Files Created/Modified

- `.gsd/milestones/M002/slices/S04/S04-PLAN.md` — added explicit failure-path-oriented verification commands for the service and routed public proof.
- `front-end/src/app/features/public-records/models/public-actor-record.model.ts` — defined the public live-read telemetry/source/phase types used across the slice.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — removed demo/local main-path fallback and implemented live-only Supabase reads with blocked-state telemetry and bounded public output.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — proves live success, blocked no-fallback behavior, redaction boundaries, grouping, and slug behavior.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` — exposed direct list-route observability state from service telemetry.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` — rendered public list observability, blocked/no-fallback wording, and bounded public list presentation.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` — exposed direct detail-route observability state, including slug-specific truth.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html` — rendered public detail observability, blocked/no-fallback wording, and bounded rollup display.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — asserts anonymous route behavior, live-source truth, blocked behavior, and slug-miss observability.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — aligned cross-slice public proof with the live-only public contract and blocked-state visibility.

## Forward Intelligence

### What the next slice should know
- S04 intentionally made the public surface reuse the reviewer live-read vocabulary; S05 should consume `PublicActorRecordsService.telemetry()` directly rather than inventing a separate public proof language.
- The public detail route now has three meaningful states to preserve in proof: matched live record, blocked live read, and successful live read with no slug match.
- The public surface is now a trustworthy dependency of S05 only because `publication_candidates` persistence was already stabilized in S03; treat S03 + S04 together as one contract boundary.

### What's fragile
- `.gsd/milestones/M002/slices/S04/S04-PLAN.md` verification commands with `--reporter=spec` — they are currently invalid for this workspace and will create false negatives until corrected.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — it now truthfully expects the blocked branch in this environment, so future live-proof work must update it carefully when real Supabase-backed success proof is added.

### Authoritative diagnostics
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — fastest proof of the public live-read contract, including blocked/no-fallback and bounded-output behavior.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — authoritative routed proof that the public pages render telemetry truth rather than reconstructing state from empty results.
- Public observability cards in `actor-records-list.component.html` and `actor-record-detail.component.html` — trustworthy because they render service telemetry directly on both success and failure branches.

### What assumptions changed
- Original assumption: public routes could still rely on demo/local publication data as a harmless presentation fallback while live integration matured. — What actually happened: that behavior would directly violate M002’s truthfulness bar, so the public surface now treats blocked live reads as first-class visible outcomes and disables silent fallback entirely.
