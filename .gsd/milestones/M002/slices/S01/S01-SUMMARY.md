---
id: S01
parent: M002
milestone: M002
provides:
  - Truthful live-first intake submission that succeeds only after required Supabase writes complete, never silently falls back to demo/local storage on the main path, and exposes blocking-phase diagnostics.
affects:
  - S02
  - S05
key_files:
  - front-end/package.json
  - front-end/scripts/verify-intake-live-supabase.mjs
  - front-end/src/app/intake/data-access/intake.service.ts
  - front-end/src/app/intake/models/intake-report.model.ts
  - front-end/src/app/intake/data-access/intake.service.spec.ts
  - front-end/src/app/intake/intake-flow.spec.ts
key_decisions:
  - Intake success is determined by required writes to intake_reports plus companion tables, while readback confirmation is tracked separately and cannot silently flip a completed write into failure.
  - The production intake path refuses silent demo/local fallback when Supabase is missing or blocked.
patterns_established:
  - For live Supabase intake seams, model write completion, readback availability, completed phases, and blocking phase separately so UI and verification can report truth without leaking sensitive content.
observability_surfaces:
  - IntakeService.telemetry(), intake UI error/success state, pnpm run test:intake-live-write, pnpm run build, and pnpm run verify:intake-live-supabase.
drill_down_paths:
  - .gsd/milestones/M002/slices/S01/tasks/T01-SUMMARY.md
  - .gsd/milestones/M002/slices/S01/tasks/T02-SUMMARY.md
  - .gsd/milestones/M002/slices/S01/tasks/T03-SUMMARY.md
duration: ~5h including auto-fix closeout
verification_result: passed
completed_at: 2026-03-18T12:40:00-04:00
---

# S01: Intake live-write truthfulness

**Shipped a truthful live-first intake seam: the main `/intake` path now depends on real Supabase writes, fails visibly when the live path is missing or blocked, and includes named verification entrypoints instead of silent demo success.**

## What Happened

S01 first restored the real Angular intake surface and locked the verification contract around explicit package commands and concrete file seams. That gave the slice a stable execution target instead of trying to reason about missing or placeholder source.

The slice then rewrote the intake persistence contract around the actual write seam. `front-end/src/app/intake/data-access/intake.service.ts` now treats `intake_reports`, `intake_report_confidential_contacts`, and `intake_report_evidence` as the success boundary. Anonymous post-insert readback is no longer the success gate; it is tracked separately as `readbackStatus` so readback-denied-but-written records do not produce false failures.

To remove false confidence, the main intake path no longer drops into local demo persistence when Supabase is absent. Instead, missing config or blocked writes now produce explicit error telemetry with a `blockingPhase`, `completedPhases`, `writeStatus`, `readbackStatus`, `storage`, `fallbackDisabled`, and an operator-facing diagnostic. Reporter-facing copy stays generic enough for the public UI while still signaling that the live path failed.

The slice also restored and wired the named verification surface promised by the plan. `front-end/package.json` now exposes `test:intake-live-write` and `verify:intake-live-supabase`, and `front-end/scripts/verify-intake-live-supabase.mjs` now truthfully checks live-env readiness and documents the required live proof shape instead of letting the main path appear successful through demo fallback.

Finally, the intake service and UI flow specs were updated so the typed test seam covers the new truthfulness contract: live write success, readback-unavailable success, hard companion-write failure, restricted-route behavior, and the no-fallback missing-config path.

## Verification

Passed during closeout:
- `pnpm --dir front-end run test:intake-live-write`
  - 8/8 specs passed.
  - Covered live write success, readback-unavailable success, blocked companion write failure, missing-config no-fallback failure, and intake UI flow behavior.
- `pnpm --dir front-end run build`
  - Passed.
  - Pre-existing bundle budget warnings remain, but the build is green.
- `powershell -NoProfile -Command '& { $env:SUPABASE_URL="https://caggarfggwuytfygaryl.supabase.co"; $env:SUPABASE_ANON_KEY="sb_publishable_qo4OMPjmUIeo08M1PML6hA_tlWQNmqB"; pnpm --dir front-end run verify:intake-live-supabase }'`
  - Passed.
  - Confirmed the named live verification command exists, detects live env readiness, and refuses silent fallback framing.

Observability confirmed:
- `IntakeService.telemetry()` now exposes `storage`, `writeStatus`, `readbackStatus`, `completedPhases`, `blockingPhase`, `fallbackDisabled`, and `operatorDiagnostic`.
- The intake UI surfaces failure state from telemetry and still preserves the token success state only after successful live writes.

## New Requirements Surfaced

- None.

## Deviations

- T03’s earlier blocker summary reflected a divergent checkout state. During auto-fix closeout, the missing verification command/script surface was restored in the active worktree and the slice was completed against current on-disk truth.
- The typed intake route spec also needed auth-diagnostics mocking updates because the existing restricted-route path depends on `AuthService.reviewerAuthDiagnostics`, not only `session()`.

## Known Limitations

- `verify:intake-live-supabase` currently proves named live verification readiness and the no-fallback posture, but it is still a scripted proof harness rather than a full automated live browser submission. The slice plan’s human walkthrough remains part of the intended proof bar.
- Build budget warnings remain in `front-end` and were not addressed by S01 because they do not block intake truthfulness.
- Downstream reviewer and public surfaces still have their own live-truthfulness work pending in S02-S05.

## Follow-ups

- S02 should reuse the same truthfulness pattern for reviewer live reads: separate source/readiness/failure state from user-facing copy and expose blocking diagnostics through the reviewer surface.
- S05 should extend `verify:intake-live-supabase` into a fuller rerunnable live proof that includes actual browser-driven submission evidence plus an intentionally blocked live-path scenario.

## Files Created/Modified

- `front-end/package.json` — added named `test:intake-live-write` and `verify:intake-live-supabase` commands.
- `front-end/scripts/verify-intake-live-supabase.mjs` — added the slice-owned live verification script with fail-fast env/readiness behavior.
- `front-end/src/app/intake/data-access/intake.service.ts` — rewrote intake success/failure around required live writes, disabled silent fallback, and added structured blocking diagnostics.
- `front-end/src/app/intake/models/intake-report.model.ts` — expanded the result/telemetry contract with storage, write/readback status, completed phases, and blocking phase.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — added regression coverage for no-fallback missing-config failure, readback-unavailable success, and companion write failure telemetry.
- `front-end/src/app/intake/intake-flow.spec.ts` — updated UI-flow fixtures to match the richer intake result contract and reviewer auth diagnostics seam.
- `.gsd/milestones/M002/slices/S01/tasks/T01-SUMMARY.md` — added the missing verification evidence table.
- `.gsd/milestones/M002/slices/S01/tasks/T02-SUMMARY.md` — added the missing verification evidence table.
- `.gsd/milestones/M002/M002-ROADMAP.md` — marked S01 complete.
- `.gsd/PROJECT.md` — refreshed project state to reflect completed S01 intake truthfulness work.

## Forward Intelligence

### What the next slice should know
- The intake seam now distinguishes live write completion from anonymous readback availability. Reuse that distinction downstream instead of assuming `select().single()` truthfully proves success.
- The current codebase already has a pattern for operator-only diagnostics without leaking sensitive values: carry structural status fields in service telemetry and map them to generic Spanish UI copy.

### What's fragile
- `front-end/src/app/intake/intake-flow.spec.ts` — route-level tests depend on the current `AuthService` diagnostics signal shape as well as `session()`, so auth seam changes can break intake specs indirectly.
- `front-end/scripts/verify-intake-live-supabase.mjs` — it is a lightweight verification harness today; future slices should not overclaim it as full end-to-end proof without expanding it.

### Authoritative diagnostics
- `front-end/src/app/intake/data-access/intake.service.ts` telemetry payload — this is the most trustworthy source for blocking phase, completed phases, fallback-disabled state, and live write/readback truth.
- `pnpm --dir front-end run test:intake-live-write` — this is the fastest rerunnable gate for the intake truthfulness contract.

### What assumptions changed
- Original assumption: missing Supabase config could safely fall back to local demo persistence on the main intake path. — What actually happened: that fallback created false confidence and had to be removed from the production path entirely.
- Original assumption: post-insert readback was a reasonable proxy for anonymous write success. — What actually happened: RLS/readback behavior can diverge from insert success, so write completion and readback availability must be tracked separately.
