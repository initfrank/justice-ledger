---
id: T02
parent: S01
milestone: M002
provides:
  - Intake submission now treats successful writes to the normalized live tables as the success contract and exposes structured write/readback outcome telemetry.
key_files:
  - front-end/src/app/intake/data-access/intake.service.ts
  - front-end/src/app/intake/models/intake-report.model.ts
  - front-end/src/app/intake/data-access/intake.service.spec.ts
  - front-end/src/app/intake/intake-flow.spec.ts
key_decisions:
  - Keep the normalized `intake_reports` + companion table writes intact and downgrade post-insert readback to optional confirmation metadata instead of a success gate.
patterns_established:
  - For live Supabase intake writes, determine success from required write completion and surface readback availability separately via structured result and telemetry fields.
observability_surfaces:
  - Intake service `telemetry()` now carries `storage`, `writeStatus`, `readbackStatus`, `blockingPhase`, and `completedPhases`; `submitReport()` returns the same write/readback truthfulness shape.
duration: 2h 25m
verification_result: passed-with-known-followups
completed_at: 2026-03-18T12:00:00-04:00
blocker_discovered: false
---

# T02: Make intake submission success depend on live write completion, not anonymous readback

**Made intake submission succeed on normalized live-write completion and report readback availability separately instead of treating anonymous readback as the success gate.**

## What Happened

I refactored `front-end/src/app/intake/data-access/intake.service.ts` so the live Supabase path now treats the `intake_reports` insert as successful when the write completes and returns a report id, then requires the companion table writes to `intake_report_confidential_contacts` and `intake_report_evidence` to finish before returning success.

The previous `insert().select().single()` readback is still used only to capture returned identifiers/confirmation when available, but missing readable `case_token` or `submitted_at` fields no longer convert a completed write into a false failure. Instead, the service now reports `readbackStatus: 'confirmed' | 'unavailable' | 'skipped'` separately from `writeStatus`.

I expanded the intake result and telemetry contract in `front-end/src/app/intake/models/intake-report.model.ts` to include `storage`, `writeStatus`, `readbackStatus`, `completedPhases`, and `blockingPhase`. The service now attaches structured failure context for required write failures so downstream UI work in T03 can expose the blocked phase truthfully without leaking sensitive content.

I updated `front-end/src/app/intake/data-access/intake.service.spec.ts` with focused regression coverage for:
- successful normalized writes across report + confidential contact + evidence tables,
- successful write completion when readback metadata is unavailable,
- truthful hard failure when a required companion write is blocked,
- existing local demo behavior with the richer result shape.

I also updated `front-end/src/app/intake/intake-flow.spec.ts` to use the expanded submission result type so the typed UI seam still compiles.

## Verification

Passed:
- `cd front-end && pnpm run test:intake-live-write`
  - 5/5 specs passed in `src/app/intake/data-access/intake.service.spec.ts`
  - Coverage included write success, companion completion, readback unavailable after successful write, and hard companion write failure.
- `cd front-end && pnpm run build`
  - Build passed successfully.
  - Existing bundle budget warnings remained (`initial` bundle size and `intake-page.component.css` budget), but no build break.

Expected follow-up / not yet passable in T02:
- `cd front-end && pnpm run verify:intake-live-supabase`
  - Fails with the reserved placeholder behavior from T01 because `SUPABASE_URL` and `SUPABASE_ANON_KEY` are missing and T03 has not yet wired live proof behavior.

I did not run the browser walkthrough because this task plan centered on the service contract and the slice’s live browser proof remains tied to T03/live env wiring.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd front-end && pnpm run test:intake-live-write` | 0 | ✅ pass | ~3s |
| 2 | `cd front-end && pnpm run build` | 0 | ✅ pass | ~3s |
| 3 | `cd front-end && pnpm run verify:intake-live-supabase` | 1 | ✅ expected pre-T03 placeholder fail | ~1s |

## Diagnostics

Future agents can inspect:
- `front-end/src/app/intake/data-access/intake.service.ts`
  - `submitReport()` success/error telemetry updates
  - `persistWithSupabase()` write-first success contract
  - structured write failure creation with `blockingPhase` + `completedPhases`
- `front-end/src/app/intake/models/intake-report.model.ts`
  - authoritative result/telemetry status fields
- `cd front-end && pnpm run test:intake-live-write`
  - proves the service distinguishes write success, readback mismatch, and hard write failure

Failure visibility added by this task:
- `telemetry().writeStatus === 'failed'` on hard live write failure
- `telemetry().blockingPhase` naming the first blocked required table phase
- `telemetry().completedPhases` showing what finished before the failure
- `telemetry().readbackStatus === 'unavailable'` when writes succeeded but readback confirmation fields were not readable

## Deviations

- Updated `front-end/src/app/intake/intake-flow.spec.ts` even though the task plan emphasized service files, because the richer `IntakeSubmissionResult` type caused a compile-time test failure in the existing typed UI flow spec.

## Known Issues

- `verify:intake-live-supabase` still exits through the intentional T01 placeholder path until T03 wires the live proof command and runtime env.
- The production intake path still retains the local demo fallback when Supabase config is absent; removing or gating that path is deferred to T03 per the slice plan.
- Angular build budget warnings remain pre-existing and were not addressed in this task.

## Files Created/Modified

- `front-end/src/app/intake/data-access/intake.service.ts` — rewrote live submission success/failure logic around required write completion and structured telemetry.
- `front-end/src/app/intake/models/intake-report.model.ts` — expanded the intake result and telemetry contract with write/readback truthfulness fields.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — added focused regression coverage for write success, readback-unavailable success, and hard companion-write failure.
- `front-end/src/app/intake/intake-flow.spec.ts` — updated the mocked submission result to match the expanded contract.
- `.gsd/milestones/M002/slices/S01/S01-PLAN.md` — marked T02 complete.
