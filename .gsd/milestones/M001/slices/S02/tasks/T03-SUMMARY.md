---
id: T03
parent: S02
milestone: M001
provides:
  - Canonical route proof now covers confidential-contact/evidence submission on the real `/intake` route and locks an inspectable demo-mode storage boundary for live verification
key_files:
  - front-end/src/app/intake/intake-flow.spec.ts
  - front-end/src/app/intake/data-access/intake.service.ts
  - front-end/package.json
key_decisions:
  - Added stable static demo-mode storage constants on `IntakeService` and a named `test:intake-service` script so future verification can inspect the sensitive/public persistence split without reconstructing command syntax or storage shape from implementation details
patterns_established:
  - Keep route-level proof authoritative by asserting both the visible success token and the stable demo inspection contract (`justice-ledger.intake-reports` vs `justice-ledger.intake-report-companions`) in one canonical path
observability_surfaces:
  - `pnpm --dir ./front-end test:intake-flow`, `pnpm --dir ./front-end test:intake-service`, `IntakeService.DEMO_*` constants, `.token-card strong`, and demo localStorage keys for reports vs companions
duration: 1h 09m
verification_result: passed
completed_at: 2026-03-17T13:18:00-04:00
blocker_discovered: false
---

# T03: Refresh route-level proof and demo-mode separation verification

**Refreshed the canonical `/intake` proof to cover confidential contact and evidence submission, then stabilized the demo-mode storage contract for deterministic live separation checks.**

## What Happened

Updated `front-end/src/app/intake/intake-flow.spec.ts` so the authoritative S01 route proof still covers anonymous access and dashboard auth redirect behavior while also locking the enriched `/intake` path introduced in S02. The spec now verifies the Spanish-first reviewer-only sections render on the real route, submits confidential contact plus evidence payloads, preserves the `.token-card strong` success seam, and asserts the stable demo inspection contract exposed by `IntakeService`.

Refined `front-end/src/app/intake/data-access/intake.service.ts` by promoting the demo-mode storage keys and record-shape contract to static constants. This makes manual verification deterministic: future agents can inspect `IntakeService.DEMO_REPORT_STORAGE_KEY`, `IntakeService.DEMO_COMPANION_STORAGE_KEY`, and `IntakeService.DEMO_STORAGE_SHAPE` to know exactly where the public-candidate report core lives and where confidential contact/evidence companions live.

Added `test:intake-service` to `front-end/package.json` so the slice’s focused service proof has a stable named command instead of relying on the malformed `pnpm test -- --watch=false ...` invocation shape that Angular rejects in this workspace. `test:intake-flow` remains the canonical route-level proof path as required by the task plan.

## Verification

Passed:
- `pnpm --dir ./front-end test:intake-flow`
- `pnpm --dir ./front-end test:intake-service`
- `pnpm --dir ./front-end build`
- Live runtime verification against `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200`
  - Opened `http://127.0.0.1:4200/intake`
  - Submitted the real public form with confidential contact details plus two evidence entries (link + reviewer note)
  - Confirmed `.token-card strong` displayed a visible `JL-...` token
  - Confirmed the success copy still included `Guarda tu token privado en un lugar seguro.`
  - Confirmed browser assertions passed with no console errors
  - Evaluated demo localStorage and verified:
    - `justice-ledger.intake-reports` stored only the main report/core fields
    - `justice-ledger.intake-report-companions` stored the confidential contact object and evidence metadata
    - the latest report record did **not** contain `confidential_contact` or `evidence`
    - the latest companion record **did** contain both `confidential_contact` and `evidence`

Slice verification status at close:
- Service proof: passed via `pnpm --dir ./front-end test:intake-service`
- Route proof: passed via `pnpm --dir ./front-end test:intake-flow`
- Build: passed via `pnpm --dir ./front-end build`
- Live runtime verification: passed in browser on `/intake`

## Diagnostics

Future agents can inspect this closure by:
- running `pnpm --dir ./front-end test:intake-flow`
- running `pnpm --dir ./front-end test:intake-service`
- opening `/intake`, submitting a demo-mode report, and checking:
  - `.token-card strong` for the visible `JL-...` token
  - `localStorage[IntakeService.DEMO_REPORT_STORAGE_KEY]` / `localStorage['justice-ledger.intake-reports']`
  - `localStorage[IntakeService.DEMO_COMPANION_STORAGE_KEY]` / `localStorage['justice-ledger.intake-report-companions']`
- inspecting `IntakeService.DEMO_STORAGE_SHAPE` to confirm the expected report-record versus companion-record fields before comparing stored objects

Failure states now surface in one place:
- broken route wiring or token regression fails `test:intake-flow`
- collapsed sensitive/public persistence boundaries fail `test:intake-service` and show up immediately in demo localStorage inspection
- runtime UI regressions remain visible through `.token-card strong`, reviewer-only section copy, and browser console assertions

## Deviations

- Refined the command surface by adding `test:intake-service` in `front-end/package.json`. This was a small task-plan-aligned adjustment to preserve a rerunnable focused proof because the slice-plan CLI form with `pnpm test -- --watch=false ...` is not accepted by Angular in this workspace.

## Known Issues

- `pnpm --dir ./front-end build` still reports the pre-existing bundle-budget warning and the intake component stylesheet budget warning. Build output succeeds and these warnings were not introduced by the T03 proof changes.

## Files Created/Modified

- `front-end/src/app/intake/intake-flow.spec.ts` — extended the canonical route proof to assert the enriched `/intake` flow and the stable demo inspection contract.
- `front-end/src/app/intake/data-access/intake.service.ts` — exposed deterministic demo-mode storage keys and record-shape constants for manual/runtime verification.
- `front-end/package.json` — added `test:intake-service` while preserving `test:intake-flow` as the authoritative route-level proof command.
- `.gsd/milestones/M001/slices/S02/S02-PLAN.md` — marked T03 complete.
- `.gsd/STATE.md` — advanced the next-action state after finishing T03.
