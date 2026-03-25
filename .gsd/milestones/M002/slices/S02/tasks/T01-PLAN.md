---
estimated_steps: 5
estimated_files: 4
---

# T01: Harden the reviewer live-read contract and service diagnostics

**Slice:** S02 — Reviewer live-read surface
**Milestone:** M002

## Description

Refactor the reviewer data-access seam so `ReviewerModerationService` becomes the authoritative source of reviewer live-read truth. This task must apply the S01 truthfulness pattern to reviewer reads: no silent demo/local fallback on the main reviewer path, explicit phase-by-phase live dependency attribution, and structured telemetry that downstream UI/tests can trust. Relevant skills for executors: `debug-like-expert` for dependency-specific failure attribution if the service contract becomes ambiguous.

## Steps

1. Extend `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` so reviewer telemetry/result types include live source, fallback-disabled state, completed read phases, blocking phase, operator diagnostic metadata, and any supporting status fields needed to distinguish successful live reads from blocked live dependencies.
2. Refactor `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` so `loadQueue()` and `loadCase()` use the live Supabase path as the main reviewer contract, refuse silent demo/local fallback when Supabase is missing or blocked, and preserve dependency-level attribution across `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates`.
3. Update `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` with service-level assertions for live-read success, missing-config/client no-fallback failure, and blocked dependency phases so the new telemetry contract is locked down before UI work begins.
4. Review `front-end/package.json` and ensure `pnpm --dir front-end run test:reviewer-moderation` is the named fast gate for this slice; if the current script is missing reviewer live-read coverage or is ambiguously named, tighten the script entry without changing unrelated verification commands.
5. Run the reviewer service verification command and fix any contract-level regressions uncovered by the new live-read truthfulness assertions.

## Must-Haves

- [ ] `ReviewerModerationService` no longer silently serves demo/local reviewer data on the main `/dashboard` read path when live Supabase is expected.
- [ ] Reviewer telemetry explicitly identifies live source vs blocked live read, completed phases, and the dependency that failed.
- [ ] Service tests cover success plus at least missing-config and dependency-blocked live-read failure states.

## Verification

- `pnpm --dir front-end run test:reviewer-moderation`
- Confirm `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` asserts reviewer live-read source/fallback-disabled/blocking-phase behavior instead of only generic phase or message fields.

## Observability Impact

- Signals added/changed: reviewer telemetry fields for source, fallback-disabled, completed phases, blocking phase, and operator diagnostic state.
- How a future agent inspects this: service spec expectations plus `ReviewerModerationService.telemetry()` output consumed by dashboard pages.
- Failure state exposed: explicit per-dependency blocked-live-read state for reviewer queue/detail loading.

## Inputs

- `front-end/src/app/intake/data-access/intake.service.ts` — S01’s truthfulness pattern for separating path readiness, completed phases, blocking phase, and fallback-disabled state.
- `.gsd/milestones/M002/slices/S01/S01-SUMMARY.md` — confirms downstream slices should reuse structural truth telemetry rather than generic success/error messaging.

## Expected Output

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — richer reviewer telemetry/result contract for live-read truthfulness.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — live-first reviewer read seam with no silent fallback and dependency-specific diagnostics.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — contract tests proving truthful success/failure behavior.
- `front-end/package.json` — stable named reviewer verification command if script wiring needed adjustment.
