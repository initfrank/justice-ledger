---
id: T01
parent: S02
milestone: M001
provides:
  - Separated intake report-core and sensitive-companion persistence seam with proof in demo and configured modes
key_files:
  - front-end/src/app/intake/models/intake-report.model.ts
  - front-end/src/app/intake/data-access/intake.service.ts
  - front-end/src/app/intake/data-access/intake.service.spec.ts
  - .gsd/milestones/M001/slices/S02/S02-PLAN.md
key_decisions:
  - D010: separate anonymous intake persistence into a core report plus review-only confidential companions
patterns_established:
  - Keep future-public report fields in `core.report` / `intake_reports` and route confidential contact plus evidence through dedicated companion storage paths keyed to the JL token/report id
observability_surfaces:
  - Focused intake service spec assertions, `IntakeService.telemetry`, and demo-mode localStorage keys `justice-ledger.intake-reports` plus `justice-ledger.intake-report-companions`
duration: 50m
verification_result: passed
completed_at: 2026-03-17T13:02:00-04:00
blocker_discovered: false
---

# T01: Lock the separated intake contract and persistence seam

**Split anonymous intake persistence into a report core plus review-only confidential companions, with deterministic demo storage and focused leak-proof service coverage.**

## What Happened

Extended the intake contract so later work can treat the main report, confidential contact details, and evidence metadata as separate first-class shapes instead of a flattened form payload. Refactored `IntakeService` so `buildCreatePayload()` emits `core` and `companions` branches under the same issued `JL-...` token, and kept the S01 telemetry/success flow intact.

On persistence, the service now writes the public-report candidate fields to `intake_reports` (or `justice-ledger.intake-reports` in demo mode) while confidential contact and evidence go through separate companion paths: `intake_report_confidential_contacts`, `intake_report_evidence`, and demo-mode `justice-ledger.intake-report-companions`. Added explicit spec assertions and failure messages so regressions point to payload shaping, Supabase mapping, or demo fallback leakage.

Also recorded D010 so downstream tasks know the approved sensitive-data seam before wiring more UI onto `/intake`.

## Verification

Passed:
- `pnpm --dir ./front-end exec ng test --watch=false --include src/app/intake/data-access/intake.service.spec.ts --browsers ChromeHeadless`
- `pnpm --dir ./front-end exec ng test --watch=false --include src/app/intake/intake-flow.spec.ts --browsers ChromeHeadless`
- `pnpm --dir ./front-end build`

Observed:
- Focused service spec passed 3/3 and proved the main report insert/storage shape excludes confidential contact and evidence fields while companion persistence still receives them.
- Route-level intake-flow spec still passes, confirming T01 did not break the existing anonymous route/token seam.
- Angular build completed successfully; existing bundle budget warning remains.

Verification deviation:
- The slice-plan command `pnpm --dir ./front-end test:intake-flow` is currently broken in this repo because pnpm treats `./front-end` as a command target (`Command "./front-end" not found`). The underlying intended check passed via the direct `ng test --include ...` form above.
- Live browser verification against `/intake` was not run in T01 because this task only changed the service/model seam; the slice’s confidential-contact/evidence UI is scheduled for T02/T03.

## Diagnostics

Future agents can inspect this boundary by:
- rerunning `front-end/src/app/intake/data-access/intake.service.spec.ts`
- checking `IntakeService.telemetry()` for success/error phase continuity
- inspecting demo-mode localStorage keys:
  - `justice-ledger.intake-reports`
  - `justice-ledger.intake-report-companions`

Failure messages in the spec now distinguish:
- payload leak into `core.report`
- Supabase core insert leak
- demo report-record leak

## Deviations

- Did not modify `front-end/src/app/core/services/supabase.service.ts`; the existing service surface already supported the separated write paths required by the plan.
- Used direct `pnpm --dir ./front-end exec ng test ...` commands for verification because the named `test:intake-flow` invocation in the slice plan is currently malformed in this workspace.

## Known Issues

- `pnpm --dir ./front-end test:intake-flow` is a broken verification command in the current package/tooling setup even though the underlying route spec itself passes.
- `pnpm --dir ./front-end build` still emits the pre-existing initial bundle budget warning.

## Files Created/Modified

- `front-end/src/app/intake/models/intake-report.model.ts` — introduced explicit report-core, confidential-contact, evidence, and combined create-payload shapes.
- `front-end/src/app/intake/data-access/intake.service.ts` — separated payload construction and persistence paths for core report vs confidential companions in Supabase and demo modes.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — added leak-proof assertions for payload shaping, deterministic demo storage, and configured Supabase mapping.
- `.gsd/milestones/M001/slices/S02/S02-PLAN.md` — marked T01 complete.
- `.gsd/STATE.md` — advanced next action to T02.
