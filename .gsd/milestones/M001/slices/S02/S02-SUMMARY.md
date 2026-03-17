---
id: S02
parent: M001
milestone: M001
provides:
  - Anonymous intake now accepts reviewer-only confidential contact details and evidence metadata while persisting the public-report candidate separately from sensitive companion records in demo and configured modes.
requires:
  - slice: S01
    provides: Public `/intake` access, Spanish-first structured report fields, and visible `JL-...` token issuance without public-account auth.
affects:
  - S03
  - S04
  - S05
key_files:
  - front-end/src/app/intake/models/intake-report.model.ts
  - front-end/src/app/intake/data-access/intake.service.ts
  - front-end/src/app/intake/data-access/intake.service.spec.ts
  - front-end/src/app/intake/features/intake-page/intake-page.component.ts
  - front-end/src/app/intake/features/intake-page/intake-page.component.html
  - front-end/src/app/intake/features/intake-page/intake-page.component.css
  - front-end/src/app/intake/intake-flow.spec.ts
  - front-end/package.json
key_decisions:
  - D010: Separate anonymous intake persistence into a public-report core plus review-only confidential companions.
patterns_established:
  - Keep future-public report fields in the core intake record and route confidential contact plus evidence through companion records keyed to the JL token/report id.
  - Compose confidential contact and evidence at submit time from dedicated UI state so reviewer-only data and File-like material never flatten into the main reactive form payload.
  - Treat `test:intake-flow` as the canonical route proof and `test:intake-service` as the focused companion-boundary proof.
observability_surfaces:
  - `pnpm --dir ./front-end test:intake-service`
  - `pnpm --dir ./front-end test:intake-flow`
  - `pnpm --dir ./front-end build`
  - `IntakeService.telemetry`
  - `.token-card strong`
  - `IntakeService.DEMO_REPORT_STORAGE_KEY` / `justice-ledger.intake-reports`
  - `IntakeService.DEMO_COMPANION_STORAGE_KEY` / `justice-ledger.intake-report-companions`
drill_down_paths:
  - .gsd/milestones/M001/slices/S02/tasks/T01-SUMMARY.md
  - .gsd/milestones/M001/slices/S02/tasks/T02-SUMMARY.md
  - .gsd/milestones/M001/slices/S02/tasks/T03-SUMMARY.md
duration: 3h 11m
verification_result: passed
completed_at: 2026-03-17T13:21:45-04:00
---

# S02: Sensitive submission data and evidence handling

**Anonymous intake now captures optional confidential contact and evidence inputs on the real `/intake` route while proving those sensitive details persist only on a separate companion path from the future public-report surface.**

## What Happened

S02 extended the S01 anonymous intake foundation without breaking its public/no-account contract. The intake model and service were refactored first so submission payloads now split into a core report plus sensitive companions under the same issued `JL-...` token. In configured mode, the main report writes to `intake_reports` while confidential contact and evidence use dedicated companion paths. In demo mode, the same separation is visible through `justice-ledger.intake-reports` for the report core and `justice-ledger.intake-report-companions` for confidential contact plus evidence metadata.

With that persistence seam locked, the real `/intake` page was expanded with Spanish-first reviewer-only sections for confidential follow-up details and supporting materials. The UI keeps these sections optional, serious in tone, and clearly framed as reserved for the review team. Evidence is handled as dedicated draft state rather than flattened form text, supporting link and note/reference entry in the live slice proof while preserving the original success-state token seam at `.token-card strong`.

Finally, the route-level proof was upgraded so the authoritative `/intake` integration spec now exercises confidential contact and evidence submission on the actual anonymous route, not a side path. The service also exposes stable demo storage constants so future slices can inspect the sensitive/public boundary deterministically during runtime checks.

For downstream work, S02’s concrete delivery is not just “more fields on intake.” It established the boundary S03 and later slices must preserve: report-core fields are the future public/moderation candidate surface, while confidential contact and evidence are review-only companion data keyed to the same token/report lineage.

## Verification

Passed:
- `pnpm --dir ./front-end test:intake-service`
- `pnpm --dir ./front-end test:intake-flow`
- `pnpm --dir ./front-end build`
- Live runtime verification against `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200`
  - opened `http://127.0.0.1:4200/intake`
  - submitted confidential contact details plus two evidence entries (link + reviewer note)
  - confirmed `.token-card strong` displayed a visible `JL-...` token
  - confirmed success copy still included `Guarda tu token privado en un lugar seguro.`
  - confirmed no browser console errors and no failed requests
  - inspected demo localStorage and verified:
    - `justice-ledger.intake-reports` stored only report-core fields
    - `justice-ledger.intake-report-companions` stored confidential contact and evidence metadata
    - the latest report record did not contain `confidential_contact` or `evidence`
    - the latest companion record did contain both `confidential_contact` and `evidence`

## Requirements Advanced

- R011 — S02 materially advanced the redaction boundary by ensuring confidential contact and evidence metadata are stored off the report-core path that later feeds public record work.
- R015 — S02 strengthened the future record chain by introducing explicit companion records linked to the same report/token lineage instead of flattening sensitive material into one intake blob.
- R016 — S02 retired the milestone risk around evidence/contact compartmentalization and keeps the end-to-end path viable for later moderation and publication slices.

## Requirements Validated

- R003 — Evidence links and reviewer-note references can be added on `/intake`, submitted successfully, and persisted only in the separated companion path.
- R005 — Optional confidential contact details can be provided through the anonymous intake flow without becoming mandatory for submission.
- R012 — Focused service proof, route proof, and live demo storage inspection verified that contact details remain compartmentalized from the main report/public-record candidate surface.

## New Requirements Surfaced

- none

## Requirements Invalidated or Re-scoped

- none

## Deviations

- Added `test:intake-service` in `front-end/package.json` because the slice-plan’s earlier direct `pnpm test -- --watch=false ...` shape was not reliable in this workspace. This kept the proof rerunnable without creating a parallel verification story.
- Promoted demo storage keys/shape to explicit `IntakeService` constants so manual verification no longer depends on reading implementation details or guessing localStorage names.

## Known Limitations

- Build output still reports the pre-existing initial bundle budget warning and the intake page stylesheet budget warning; the build succeeds, but these budget thresholds remain unresolved.
- Live slice proof covered evidence as links and reviewer-note references. File-selection handling is wired into the component and service boundary, but this slice did not add deeper integrity, upload hardening, or storage-backed binary verification.
- Confidential data is now separated from the public-report candidate path, but S03 still needs to decide exactly how reviewer surfaces expose companion records without broadening operator visibility.

## Follow-ups

- S03 should consume the companion boundary directly rather than reconstructing sensitive fields from the report core; reviewer detail views should load report core and companions as separate concerns.
- S03 should preserve the stable demo inspection contract when adding reviewer tooling so runtime verification can still confirm no leakage into the main report record.
- Later hardening work should revisit bundle/style budgets and evidence integrity depth once the milestone’s core workflow is assembled.

## Files Created/Modified

- `front-end/src/app/intake/models/intake-report.model.ts` — introduced explicit report-core, confidential-contact, evidence, and combined create-payload shapes.
- `front-end/src/app/intake/data-access/intake.service.ts` — split payload construction and persistence into report-core versus sensitive companion paths and exposed stable demo storage constants.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — added focused assertions that sensitive fields never flatten into the main report insert/storage path.
- `front-end/src/app/intake/features/intake-page/intake-page.component.ts` — added reviewer-only contact controls, evidence draft state, and submit-time composition into the separated intake contract.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — added Spanish-first confidential-contact and evidence sections on the real `/intake` route while preserving the token success seam.
- `front-end/src/app/intake/features/intake-page/intake-page.component.css` — styled the reviewer-only intake sections, evidence summaries, and validation states.
- `front-end/src/app/intake/intake-flow.spec.ts` — upgraded the canonical anonymous route proof to cover confidential contact, evidence, and the stable demo storage boundary.
- `front-end/package.json` — added `test:intake-service` alongside the canonical `test:intake-flow` command.
- `.gsd/REQUIREMENTS.md` — marked R003, R005, and R012 validated with the proof produced by S02.
- `.gsd/milestones/M001/M001-ROADMAP.md` — marked S02 complete.

## Forward Intelligence

### What the next slice should know
- Reviewer work should treat intake data as two related records: a report-core object for public/moderation candidate fields and a companion object for confidential contact plus evidence. That boundary is now the safe default and should not be collapsed in S03.
- The canonical live inspection contract is deterministic: `justice-ledger.intake-reports` contains report-core records and `justice-ledger.intake-report-companions` contains the sensitive companions. Use `IntakeService.DEMO_*` constants instead of hardcoding assumptions.
- The token lineage is the glue. Both report-core and companion records are keyed to the same `JL-...` token/report id, so reviewer retrieval and future publication prep should preserve that linkage rather than duplicating identity logic.

### What's fragile
- `front-end/src/app/intake/features/intake-page/intake-page.component.css` — the intake page now exceeds its style budget, so visual additions in later slices can trip budgets faster unless styles are consolidated or thresholds are revisited.
- Evidence handling beyond metadata/reference capture — the current slice proves safe separation and UI flow, but not stronger binary upload persistence or integrity guarantees, so downstream code should avoid overstating what M001 evidence support means.

### Authoritative diagnostics
- `pnpm --dir ./front-end test:intake-service` — best signal that sensitive fields are not leaking into the main report persistence path.
- `pnpm --dir ./front-end test:intake-flow` — authoritative route-level proof that anonymous `/intake` still works end-to-end with confidential contact, evidence, and visible token success.
- Demo localStorage inspection via `IntakeService.DEMO_REPORT_STORAGE_KEY` and `IntakeService.DEMO_COMPANION_STORAGE_KEY` — fastest trustworthy runtime check for the storage boundary in placeholder-credential mode.

### What assumptions changed
- “Adding evidence/contact is mainly a UI extension” — actually the risky part was the persistence seam; separating core versus companion records first made the later UI and route proof safe.
- “The existing generic test command in the plan is enough” — in this workspace it was better to codify stable named commands so future agents can rerun proof without reconstructing Angular CLI argument quirks.
