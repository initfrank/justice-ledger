---
id: T02
parent: S02
milestone: M001
provides:
  - Spanish-first anonymous intake UI now captures optional reviewer-only confidential contact details and evidence references on the real /intake path while preserving the visible JL token success seam
key_files:
  - front-end/src/app/intake/features/intake-page/intake-page.component.ts
  - front-end/src/app/intake/features/intake-page/intake-page.component.html
  - front-end/src/app/intake/features/intake-page/intake-page.component.css
  - front-end/src/app/intake/intake-flow.spec.ts
key_decisions:
  - none
patterns_established:
  - Keep confidential contact and evidence as auxiliary component state and dedicated optional controls, then compose them into the separated T01 payload only at submit time so File objects and reviewer-only metadata never flatten into the core form record
observability_surfaces:
  - IntakePageComponent validation/error surfaces for confidential contact and evidence, browser-visible .token-card strong success token, and demo localStorage keys justice-ledger.intake-reports plus justice-ledger.intake-report-companions
duration: 1h 12m
verification_result: passed
completed_at: 2026-03-17T13:12:00-04:00
blocker_discovered: false
---

# T02: Add confidential-contact and evidence controls to the anonymous intake UI

**Added reviewer-only contact and evidence sections to `/intake`, composed them into the separated intake payload, and preserved the visible JL token success state.**

## What Happened

Extended `IntakePageComponent` so the existing Spanish-first reactive intake form can collect optional confidential follow-up details and evidence references without turning file-like inputs into plain serialized form fields. The component now keeps evidence drafts in dedicated signal state, supports adding selected local files as metadata-only evidence drafts, accepts reviewer-only links and text references, and builds `confidentialContact` plus `evidence` only at submit time before calling `IntakeService.submitReport()`.

Updated the `/intake` template with two calm, clearly labeled reviewer-only sections: one for confidential contact and another for evidence/material references. The copy explicitly frames both sections as optional and review-reserved. The existing success-state structure, including `.token-card strong`, was preserved unchanged.

Refined the CSS so the new sections feel integrated with the current serious intake experience instead of bolted on. Added distinct panel styling for reviewer-only sections, evidence summary cards, inline validation, and stable button ids for deterministic UI verification.

Also refreshed `front-end/src/app/intake/intake-flow.spec.ts` so route-level proof now exercises confidential contact and evidence composition on the real anonymous route and still asserts the token success state.

## Verification

Passed:
- `pnpm --dir ./front-end test:intake-flow`
- `pnpm --dir ./front-end build`
- Live runtime verification against `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200`
  - Submitted `/intake` with confidential contact and two evidence entries (link + reference note)
  - Confirmed `.token-card strong` rendered a `JL-...` token
  - Confirmed no browser console errors and no failed network requests
  - Inspected demo-mode localStorage and verified:
    - `justice-ledger.intake-reports` held only the main report/core fields
    - `justice-ledger.intake-report-companions` held the confidential contact object plus evidence metadata

Verification deviation:
- The slice-plan command `pnpm --dir ./front-end test -- --watch=false --include src/app/intake/data-access/intake.service.spec.ts --browsers ChromeHeadless` is still malformed in this workspace because Angular receives an extra `--` and rejects the arguments. This is an existing command-shape issue rather than a T02 regression. T02’s required route proof, build, and live runtime checks all passed.

## Diagnostics

Future agents can inspect this UI work by:
- running `pnpm --dir ./front-end test:intake-flow`
- starting the app and opening `/intake`
- checking evidence/contact validation messages rendered from `telemetry().validationErrors` and `evidenceError()`
- submitting the form in demo mode and inspecting:
  - `localStorage['justice-ledger.intake-reports']`
  - `localStorage['justice-ledger.intake-report-companions']`
- confirming the success token remains visible at `.token-card strong`

## Deviations

- Added stable ids (`#addEvidenceLinkButton`, `#addEvidenceNoteButton`) to the evidence action buttons to make real browser verification deterministic. This does not change UX but improves route-level proof and future automation reliability.

## Known Issues

- `pnpm --dir ./front-end build` still reports the pre-existing initial bundle budget warning and now also reports the intake component stylesheet budget warning because the page has gained two substantial reviewer-only sections.
- The focused service-spec command shape in the slice plan remains broken in this workspace when invoked exactly as written with `pnpm test -- --watch=false ...`.

## Files Created/Modified

- `front-end/src/app/intake/features/intake-page/intake-page.component.ts` — added confidential-contact controls, evidence draft state, submit composition, and evidence validation/removal helpers.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — added Spanish-first reviewer-only contact and evidence sections while preserving the existing success token surface.
- `front-end/src/app/intake/features/intake-page/intake-page.component.css` — styled the new reviewer-only sections, evidence summaries, and inline validation states coherently with the existing intake page.
- `front-end/src/app/intake/intake-flow.spec.ts` — expanded the anonymous route proof to include confidential contact and evidence payload submission plus token success verification.
