---
estimated_steps: 5
estimated_files: 4
---

# T01: Lock the separated intake contract and persistence seam

**Slice:** S02 — Sensitive submission data and evidence handling
**Milestone:** M001

## Description

Create the safe default boundary for this slice before any UI expansion: the existing anonymous intake contract must grow into an explicit report-core plus sensitive companions model, and `IntakeService` must persist those shapes separately in both Supabase-configured and demo/local modes. This task directly advances R003, R005, and R012 by making evidence and confidential contact first-class inputs without letting them leak into the future public-record candidate surface.

Relevant installed skill: `frontend-design` is optional here only if small reporter-facing labels or helper text are touched while adjusting form-adjacent model types; the main work is data-shape and persistence safety.

## Steps

1. Update `front-end/src/app/intake/models/intake-report.model.ts` to define explicit types for the intake report core, optional confidential contact details, evidence drafts/metadata, and the combined create payload/result shape that later tasks can consume.
2. Refactor `front-end/src/app/intake/data-access/intake.service.ts` so payload building keeps the report core separate from confidential contact and evidence companions, preserves `JL-...` token issuance, and maintains the existing telemetry/error model from S01.
3. Implement separated persistence mapping for both runtime modes: when Supabase is configured, map the core report and companion records through distinct write paths/contracts; when it is not configured, persist the main report and review-only companions under clearly separate demo-mode localStorage keys or object branches.
4. Expand `front-end/src/app/intake/data-access/intake.service.spec.ts` with assertions that prove confidential contact fields and evidence metadata are not flattened into the main report record and that demo-mode separation is inspectable and deterministic.
5. Run the focused service proof and tighten any failure messages so a future executor can immediately tell whether a regression came from payload shaping, Supabase mapping, or demo-mode fallback persistence.

## Must-Haves

- [ ] The authoritative intake types now distinguish report-core fields from confidential-contact and evidence companion fields.
- [ ] `IntakeService` persists the main report separately from sensitive companions in both configured and demo modes while preserving token issuance and telemetry.
- [ ] Focused service tests fail loudly if confidential contact or evidence details leak into the main report path.

## Verification

- `pnpm --dir ./front-end test -- --watch=false --include src/app/intake/data-access/intake.service.spec.ts --browsers ChromeHeadless`
- Review the spec assertions/output to confirm the main report shape excludes confidential contact details and evidence companion records while token issuance still passes.

## Observability Impact

- Signals added/changed: intake submission telemetry and service-level failure messages now cover evidence/contact mapping and separated persistence behavior.
- How a future agent inspects this: rerun the focused service spec and inspect demo-mode localStorage keys/object shape asserted by the tests.
- Failure state exposed: regressions identify whether the leak occurred in payload construction, configured persistence mapping, or local fallback storage.

## Inputs

- `front-end/src/app/intake/models/intake-report.model.ts` — current S01 intake contract that needs to be extended instead of replaced.
- `front-end/src/app/intake/data-access/intake.service.ts` — existing tokenized anonymous intake persistence seam established in S01.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — current service proof to expand first, per the slice research build order.
- S01 forward intelligence — preserve placeholder-safe Supabase behavior, the current telemetry seam, and token issuance continuity while changing persistence structure.

## Expected Output

- `front-end/src/app/intake/models/intake-report.model.ts` — separated report-core / confidential-contact / evidence contract used by later UI and route tasks.
- `front-end/src/app/intake/data-access/intake.service.ts` — safe persistence seam that stores sensitive companions separately from the main report path.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — durable proof of the sensitive-data boundary in both configured and demo modes.
