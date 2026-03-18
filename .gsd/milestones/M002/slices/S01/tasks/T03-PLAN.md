---
estimated_steps: 5
estimated_files: 6
---

# T03: Remove production-path fallback and surface actionable live-path failure state in the intake UI

**Slice:** S01 — Intake live-write truthfulness
**Milestone:** M002

## Description

Finish the slice by removing silent demo/local fallback from the production intake flow, threading the truthful live-status contract into the intake UI, and adding the named rerunnable proof command for live Supabase verification. This closes R028, R035, and R037 for the intake surface while also contributing the intake-side groundwork for R036 and later end-to-end proof.

Relevant skills to load before execution: `debug-like-expert` if fallback branches or operator diagnostics are spread across multiple seams and need careful evidence-based cleanup.

## Steps

1. Inspect the restored intake service, shared Supabase/config service, and intake UI to locate every production-path demo/local fallback branch that can make the main intake loop appear successful when live Supabase is unavailable or blocked.
2. Remove those fallback branches from the production intake submission path or gate them behind an explicit dev/test-only mode that cannot silently activate in the main loop.
3. Thread structured submission status and failure diagnostics into the intake UI so reporter-facing copy stays generic while operator-facing state remains actionable about config, policy, schema drift, or insert-phase failures.
4. Add or update the rerunnable live verification command/script so S01 has a named proof surface for both successful live submission and visible blocked-live-path failure behavior.
5. Re-run intake tests and the frontend build, then confirm the live verification command is documented and callable for proof capture.

## Must-Haves

- [ ] The main intake path cannot silently switch to demo/local success when live Supabase is expected.
- [ ] Operators can identify the blocking live phase from surfaced diagnostics without exposing sensitive report contents to the public/reporter UI.

## Verification

- `cd front-end && pnpm run test:intake-live-write && pnpm run build && pnpm run verify:intake-live-supabase`
- Browser walkthrough of `/intake` proving live success is truthful and blocked live writes surface explicit failure instead of fallback success.

## Observability Impact

- Signals added/changed: UI-visible source/status truth plus operator-facing failure diagnostics for intake submission.
- How a future agent inspects this: intake UI state, verification command output, and any structured telemetry/status fields added in the intake service.
- Failure state exposed: fallback-disabled live-path failure with actionable operator detail and generic reporter messaging.

## Inputs

- `front-end/src/app/intake/data-access/intake.service.ts` and intake tests from T02 — write-first contract to expose on the UI.
- `front-end/src/app/core/services/supabase.service.ts` and intake UI files — composition seams for disabling fallback and surfacing truthful status.

## Expected Output

- Intake service/UI/config files and command wiring — production-path no-fallback behavior, actionable operator diagnostics, and a named live verification entrypoint ready for slice proof.
