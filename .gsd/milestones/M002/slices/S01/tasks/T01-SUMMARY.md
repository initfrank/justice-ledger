---
id: T01
parent: S01
milestone: M002
provides:
  - Restored the real Angular intake source surface into the M002 worktree and locked the slice verification command/file contract.
key_files:
  - front-end/package.json
  - front-end/scripts/verify-intake-live-supabase.mjs
  - .gsd/milestones/M002/slices/S01/S01-PLAN.md
  - .gsd/milestones/M002/slices/S01/tasks/T01-PLAN.md
key_decisions:
  - Reused the restored `test:intake-service` spec as the slice-owned `test:intake-live-write` entrypoint and reserved live proof behind a dedicated script that fails fast when live env is missing.
patterns_established:
  - Treat slice verification as named package entrypoints plus explicit file seams before changing runtime behavior.
observability_surfaces:
  - front-end/package.json script names, front-end/scripts/verify-intake-live-supabase.mjs fail-fast env diagnostics, and the concrete intake/supabase/ui spec paths documented in the slice plan.
duration: 40m
verification_result: passed
completed_at: 2026-03-18T11:38:45-04:00
blocker_discovered: false
---

# T01: Restore the intake source surface and lock the slice verification contract

**Restored the Angular intake source tree and reserved stable intake truthfulness verification commands for the rest of S01.**

## What Happened

I restored the missing `front-end/` application source into the M002 worktree from the existing sibling worktree copy, then confirmed the concrete slice seams on disk: `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/src/app/core/services/supabase.service.ts`, `front-end/src/app/intake/features/intake-page/*`, `front-end/src/app/intake/data-access/intake.service.spec.ts`, and `front-end/src/app/intake/intake-flow.spec.ts`.

After inspecting the real package wiring, I added the slice-owned verification aliases in `front-end/package.json`:
- `test:intake-live-write` → aliases the existing intake service spec command
- `verify:intake-live-supabase` → points to a reserved script at `front-end/scripts/verify-intake-live-supabase.mjs`

I also updated the task and slice plan artifacts to record the exact file paths and command names downstream tasks should modify and run, and added the missing `## Observability Impact` section to the task plan.

## Verification

- Ran `find front-end/src/app -maxdepth 5 -type f | sort | sed -n '1,200p'` and confirmed the restored tree contains the intake service, Supabase service, intake UI files, and existing spec files.
- Verified command wiring in `front-end/package.json`:
  - `pnpm run test:intake-live-write`
  - `pnpm run build`
  - `pnpm run verify:intake-live-supabase`
- Verified required concrete files exist with shell checks for:
  - `front-end/src/app/intake/data-access/intake.service.ts`
  - `front-end/src/app/core/services/supabase.service.ts`
  - `front-end/src/app/intake/features/intake-page/intake-page.component.ts`
  - `front-end/src/app/intake/data-access/intake.service.spec.ts`
  - `front-end/src/app/intake/intake-flow.spec.ts`
  - `front-end/scripts/verify-intake-live-supabase.mjs`
- Ran `cd front-end && node scripts/verify-intake-live-supabase.mjs` and observed the expected fail-fast placeholder diagnostic when `SUPABASE_URL` / `SUPABASE_ANON_KEY` are absent. That confirms the reserved live verification entrypoint is present and surfaces config failure explicitly.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `find front-end/src/app -maxdepth 5 -type f | sort | sed -n '1,200p'` | 0 | ✅ pass | ~1s |
| 2 | `test -f front-end/src/app/intake/data-access/intake.service.ts && test -f front-end/src/app/core/services/supabase.service.ts && test -f front-end/src/app/intake/features/intake-page/intake-page.component.ts && test -f front-end/src/app/intake/data-access/intake.service.spec.ts && test -f front-end/src/app/intake/intake-flow.spec.ts && test -f front-end/scripts/verify-intake-live-supabase.mjs` | 0 | ✅ pass | ~1s |
| 3 | `cd front-end && node scripts/verify-intake-live-supabase.mjs` | 1 | ✅ expected fail-fast | ~1s |

## Diagnostics

- Inspect slice command names in `front-end/package.json`.
- Inspect reserved live-proof behavior in `front-end/scripts/verify-intake-live-supabase.mjs`.
- Inspect concrete runtime seams in:
  - `front-end/src/app/intake/data-access/intake.service.ts`
  - `front-end/src/app/core/services/supabase.service.ts`
  - `front-end/src/app/intake/features/intake-page/intake-page.component.ts`
  - `front-end/src/app/intake/data-access/intake.service.spec.ts`
  - `front-end/src/app/intake/intake-flow.spec.ts`
- If future live-proof runs fail before T03 is complete, the placeholder script currently reports missing env vars and echoes the authoritative write-table seam (`public.intake_reports`, `public.intake_report_confidential_contacts`, `public.intake_report_evidence`).

## Deviations

- None.

## Known Issues

- `verify:intake-live-supabase` is intentionally a reserved placeholder in T01; it does not yet execute the live anonymous submission proof. T03 should replace or extend it with the real live success + blocked-live-path verification workflow.
- The restored intake service still contains the demo/local fallback and chained report insert readback behavior identified by the slice research; those are left for T02/T03 per plan.

## Files Created/Modified

- `front-end/package.json` — added the slice-owned `test:intake-live-write` alias and reserved `verify:intake-live-supabase` command.
- `front-end/scripts/verify-intake-live-supabase.mjs` — added fail-fast placeholder wiring for the named live verification contract.
- `.gsd/milestones/M002/slices/S01/S01-PLAN.md` — documented the exact intake, UI, Supabase, and verification file/command targets locked by T01.
- `.gsd/milestones/M002/slices/S01/tasks/T01-PLAN.md` — added the missing Observability Impact section and recorded how the new verification contract is inspected.
