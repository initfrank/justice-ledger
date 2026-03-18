---
estimated_steps: 4
estimated_files: 4
---

# T01: Restore the intake source surface and lock the slice verification contract

**Slice:** S01 — Intake live-write truthfulness
**Milestone:** M002

## Description

Materialize the missing Angular source tree in this worktree before any intake logic changes, then lock in the concrete verification contract this slice will use. Executors should treat the research finding as authoritative: this task is about making the real code surface available and naming the exact test/build/live-proof entrypoints, not yet changing intake truthfulness behavior.

Relevant skills to load before execution: `debug-like-expert` for disciplined verification if the source restore reveals missing or drifted files.

## Steps

1. Restore or materialize the `front-end` source content needed for the intake slice inside this worktree without redesigning behavior; confirm the intake service, Supabase service, intake UI, and existing test/command wiring are present on disk.
2. Inspect the restored project structure just enough to identify the exact files and command names S01 will modify for intake service logic, UI status handling, build verification, and live verification.
3. Add or reserve the named verification entrypoints required by the slice plan (`test:intake-live-write`, `verify:intake-live-supabase`, or project-equivalent command names) so downstream tasks have unambiguous targets.
4. Update the task and slice planning artifacts if the restored project uses slightly different concrete file paths or command names than the milestone context expected.

## Must-Haves

- [ ] The worktree contains the actual intake-related Angular source files needed for S01 execution.
- [ ] The exact verification file paths and command names for intake tests, build proof, and live verification are documented and present.

## Verification

- `find front-end/src/app -maxdepth 5 -type f | sort | sed -n '1,200p'`
- Confirm the restored tree contains the intake service, Supabase service, intake UI files, and the command wiring referenced by the slice plan.

## Inputs

- `.gsd/milestones/M002/slices/S01/S01-RESEARCH.md` — identifies that the actual Angular source is currently missing from this worktree and must be restored before meaningful execution.
- `supabase/migrations/20260317_001_m001_core_tables.sql` — confirms the authoritative write-table seam the later verification contract must target.

## Expected Output

- `front-end/...` — restored source tree containing the real intake implementation surface.
- `.gsd/milestones/M002/slices/S01/S01-PLAN.md` and this task plan — updated, concrete file paths and verification entrypoints that downstream executors can run without rediscovery.

## Observability Impact

- Signals changed: this task makes the intake slice inspectable by restoring the real Angular intake surfaces and reserving stable verification commands for service truthfulness (`test:intake-live-write`) and live Supabase proof (`verify:intake-live-supabase`).
- How future agents inspect it: read `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/src/app/core/services/supabase.service.ts`, `front-end/src/app/intake/features/intake-page/*`, `front-end/src/app/intake/data-access/intake.service.spec.ts`, `front-end/src/app/intake/intake-flow.spec.ts`, and `front-end/package.json`; run the named scripts from `front-end/`.
- Failure state now visible: missing source surface, missing command wiring, or missing live-proof env/config now fail through concrete missing-file checks or the reserved verification script instead of forcing downstream agents to rediscover the contract.
