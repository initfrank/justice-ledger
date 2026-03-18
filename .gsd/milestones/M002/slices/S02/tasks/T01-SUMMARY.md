---
id: T01
parent: S02
milestone: M002
provides:
  - Reviewer live-read telemetry and service assertions that distinguish successful Supabase reads from blocked live dependencies without silent demo/local fallback.
key_files:
  - front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
  - front-end/package.json
  - .gsd/milestones/M002/slices/S02/S02-PLAN.md
key_decisions:
  - Reviewer queue/detail reads now treat Supabase as the only authoritative main-path source and expose blocked dependency phases instead of silently serving demo/local data.
patterns_established:
  - Mirror the S01 truthfulness pattern for reviewer live reads by separating source, fallback-disabled state, completed phases, blocking phase, and redacted operator diagnostics.
observability_surfaces:
  - ReviewerModerationService.telemetry(), reviewer service/routed specs, and pnpm --dir front-end run test:reviewer-moderation
duration: ~1h
verification_result: passed
completed_at: 2026-03-18T12:52:00-04:00
blocker_discovered: false
---

# T01: Harden the reviewer live-read contract and service diagnostics

**Hardened reviewer live reads so the main dashboard path is Supabase-only, exposes blocking-phase telemetry, and is covered by a reviewer-specific fast verification gate.**

## What Happened

I first patched the slice plan’s pre-flight observability gap by adding an explicit verification requirement for blocked live-read assertions and redacted diagnostics.

Then I extended `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` so reviewer telemetry can carry the live source, fallback-disabled state, completed phases, blocking phase, live-read status, and structured operator diagnostic metadata needed for truthful downstream UI/state reporting.

Next I refactored `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` so `loadQueue()` and `loadCase()` now run through a live Supabase read seam with phase-by-phase dependency attribution across `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates`. When live reviewer dependencies are missing or blocked, the service now fails explicitly, marks the live read as blocked, and emits structural diagnostics instead of silently reading demo/local data.

I updated `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` to lock down the new contract with three service-level cases: successful live read, missing-config/missing-client no-fallback failure, and dependency-blocked failure with explicit phase attribution plus redaction-oriented diagnostic expectations.

I also tightened `front-end/package.json` so `pnpm --dir front-end run test:reviewer-moderation` includes both the reviewer service spec and the routed reviewer workflow spec. Because the richer telemetry contract changed the service type shape, I refreshed `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` mock telemetry state to stay compatible with the new reviewer signals.

## Verification

I ran the slice-owned reviewer gate with the updated script entrypoint:
- `pnpm --dir front-end run test:reviewer-moderation`

That command passed with both the service spec and routed reviewer workflow spec included. The service assertions now verify live-read source/fallback-disabled/blocking-phase behavior directly, and the routed spec still passes with the richer telemetry shape.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end run test:reviewer-moderation` | 0 | ✅ pass | ~24s |

## Diagnostics

Future agents can inspect reviewer live-read truthfulness through:
- `ReviewerModerationService.telemetry()` for `source`, `liveReadStatus`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, `selectedCaseToken`, `publicationReady`, `operatorDiagnostic`, and `operatorDiagnosticMetadata`.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` for the authoritative contract checks covering live success, missing-config failure, and dependency-blocked failure.
- `pnpm --dir front-end run test:reviewer-moderation` as the fast slice gate.

## Deviations

- I updated `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` even though it was not listed in the expected output, because the richer telemetry contract changed the mocked service shape used by the named reviewer verification command.
- I also patched `.gsd/milestones/M002/slices/S02/S02-PLAN.md` to satisfy the task’s required pre-flight observability fix before implementation.

## Known Issues

- `loadCase()` currently treats a missing case token after successful table reads as a blocked read attributed to the final read phase; that is sufficient for T01’s truthfulness contract, but T02 may want to refine how the UI distinguishes “live read succeeded but case token was absent” from upstream dependency failures.
- Slice-level `pnpm --dir front-end run build` verification remains for a later task in this slice and was not run in T01.

## Files Created/Modified

- `.gsd/milestones/M002/slices/S02/S02-PLAN.md` — added an explicit failure-path verification requirement for blocked reviewer live reads and redacted diagnostics.
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — expanded reviewer telemetry types with live-read source/status, fallback-disabled state, completed phases, blocking phase, and operator diagnostic metadata.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — rewrote reviewer reads to use a live-first Supabase contract with explicit failure attribution and no silent demo/local fallback on the main read path.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — added truthfulness assertions for live success, missing-config no-fallback failure, and dependency-blocked reviewer reads.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — updated mock telemetry state to match the richer reviewer contract used by the named verification gate.
- `front-end/package.json` — tightened `test:reviewer-moderation` so it includes reviewer service coverage alongside routed reviewer workflow coverage.
