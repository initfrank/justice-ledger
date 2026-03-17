# S02: Sensitive submission data and evidence handling

**Goal:** Extend the anonymous intake flow so a reporter can add supporting evidence and optional confidential contact details while the app stores sensitive companions on a distinct review-only path from the future public record surface.
**Demo:** An anonymous visitor opens `/intake`, adds confidential follow-up details and at least one evidence item, submits successfully, receives a visible `JL-...` token, and the resulting persisted demo-mode records clearly separate the main report from confidential contact and evidence metadata.

## Must-Haves

- Evidence can be attached or represented as explicit submitted-material metadata on the existing anonymous intake path.
- Optional confidential contact details are captured and persisted separately from the main report/public-record candidate fields.
- Demo-mode persistence and Supabase-mode mapping both preserve the sensitive-data boundary instead of flattening everything into one record.
- The existing anonymous `/intake` route, Spanish-first UX, and visible token success seam remain intact.

## Proof Level

- This slice proves: integration
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `pnpm --dir ./front-end test -- --watch=false --include src/app/intake/data-access/intake.service.spec.ts --browsers ChromeHeadless`
- `pnpm --dir ./front-end test:intake-flow`
- `pnpm --dir ./front-end build`
- Live runtime verification against `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200`: submit `/intake` with confidential contact plus evidence, confirm `.token-card strong` shows a `JL-...` token, and inspect local demo persistence to verify the main report record is separate from confidential contact/evidence companion data.

## Observability / Diagnostics

- Runtime signals: `IntakeService.telemetry` phase/message updates plus explicit validation or persistence errors for evidence/contact submission.
- Inspection surfaces: focused service spec, `test:intake-flow`, browser-visible `.token-card strong`, and demo-mode localStorage keys/objects for the main report versus sensitive companions.
- Failure visibility: service-level test assertions on separated payload mapping, UI validation/error state on `/intake`, and browser/localStorage inspection when submission succeeds but persistence shape is wrong.
- Redaction constraints: confidential contact details and evidence descriptors must stay out of the future-public report surface and out of broad console/log output.

## Integration Closure

- Upstream surfaces consumed: `front-end/src/app/intake/models/intake-report.model.ts`, `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/src/app/intake/features/intake-page/*`, `front-end/src/app/core/services/supabase.service.ts`, and S01’s router/token proof in `front-end/src/app/intake/intake-flow.spec.ts`.
- New wiring introduced in this slice: intake form controls and file-selection handling mapped into separated intake payloads/persistence helpers, plus verification hooks that expose the sensitive/public boundary in demo mode.
- What remains before the milestone is truly usable end-to-end: reviewer moderation screens and bounded public actor record publication are still pending in S03–S05.

## Tasks

- [x] **T01: Lock the separated intake contract and persistence seam** `est:1.5h`
  - Why: S02’s core risk is accidentally flattening confidential contact and evidence into the same stored report shape that later feeds review/publication work; the service contract and persistence seam must become safe before UI changes build on it.
  - Files: `front-end/src/app/intake/models/intake-report.model.ts`, `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/src/app/intake/data-access/intake.service.spec.ts`, `front-end/src/app/core/services/supabase.service.ts`
  - Do: Extend the intake model with explicit report-core, confidential-contact, and evidence metadata/value types; refactor `IntakeService` so payload building and persistence write the core report separately from review-only companions in both Supabase-configured and demo/local fallback modes; preserve `JL-...` token issuance and existing telemetry patterns; add focused service assertions that prove contact/evidence never flatten into the main report path. Executors should load the installed `frontend-design` skill only for copy/UX tone awareness if they touch any reporter-facing labels while adjusting form-adjacent model types.
  - Verify: `pnpm --dir ./front-end test -- --watch=false --include src/app/intake/data-access/intake.service.spec.ts --browsers ChromeHeadless`
  - Done when: the service spec proves separated payload/persistence behavior in configured and demo modes, and the main persisted report shape excludes confidential contact fields and evidence companion details.
- [x] **T02: Add confidential-contact and evidence controls to the anonymous intake UI** `est:1.5h`
  - Why: The slice is only real if a reporter can actually supply optional follow-up details and evidence through the existing Spanish-first public form without creating a second path or breaking token continuity.
  - Files: `front-end/src/app/intake/features/intake-page/intake-page.component.ts`, `front-end/src/app/intake/features/intake-page/intake-page.component.html`, `front-end/src/app/intake/features/intake-page/intake-page.component.css`, `front-end/src/app/intake/models/intake-report.model.ts`, `front-end/src/app/intake/data-access/intake.service.ts`
  - Do: Extend the existing `/intake` reactive form with optional confidential-contact controls and evidence/file selection handling that feeds the separated contract introduced in T01; keep the form Spanish-first, serious in tone, and explicit that these details are reviewer-only; ensure `File` objects stay out of plain text form serialization, maintain validation clarity, and preserve the existing success-state token presentation at `.token-card strong`. Executors should load the installed `frontend-design` skill and apply it with restraint so the added sections feel deliberate and trustworthy rather than bolted on.
  - Verify: `pnpm --dir ./front-end build`
  - Done when: `/intake` has working reviewer-only contact/evidence inputs bound to the new contract, submission still reaches the success state, and the visible token seam remains unchanged.
- [x] **T03: Refresh route-level proof and demo-mode separation verification** `est:1h`
  - Why: The slice definition of done requires assembled proof that the anonymous route still works end-to-end and that a future agent can inspect the sensitive/public boundary in the active placeholder-credential environment.
  - Files: `front-end/src/app/intake/intake-flow.spec.ts`, `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/package.json`
  - Do: Update the canonical router/integration proof so `/intake` can submit confidential contact and evidence on the real public route while preserving anonymous access, token visibility, and dashboard auth behavior from S01; if needed, add or refine a named verification command but avoid creating a parallel proof path; document or expose the demo-mode storage keys/object shape clearly enough that runtime verification can confirm separated persistence without ambiguity.
  - Verify: `pnpm --dir ./front-end test:intake-flow`
  - Done when: the route-level proof covers the new fields on the real `/intake` path, token visibility still passes, and demo-mode separation can be inspected deterministically during live verification.

## Files Likely Touched

- `front-end/src/app/intake/models/intake-report.model.ts`
- `front-end/src/app/intake/data-access/intake.service.ts`
- `front-end/src/app/intake/data-access/intake.service.spec.ts`
- `front-end/src/app/intake/features/intake-page/intake-page.component.ts`
- `front-end/src/app/intake/features/intake-page/intake-page.component.html`
- `front-end/src/app/intake/features/intake-page/intake-page.component.css`
- `front-end/src/app/intake/intake-flow.spec.ts`
- `front-end/package.json`
