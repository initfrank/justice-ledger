---
estimated_steps: 5
estimated_files: 5
---

# T02: Add confidential-contact and evidence controls to the anonymous intake UI

**Slice:** S02 — Sensitive submission data and evidence handling
**Milestone:** M001

## Description

Make the new sensitive-data boundary usable on the real public path by extending the existing Spanish-first `/intake` form with reviewer-only contact and evidence inputs. This task should not invent a second flow; it must build directly on the S01 intake page and the separated contract from T01 so a reporter can actually provide optional corroboration details and supporting materials while the visible token success seam stays intact.

Relevant installed skill: `frontend-design` should be loaded for this task. Use it with restraint to keep the new sections calm, serious, and trustworthy for a Spanish-first witness-reporting experience rather than flashy.

## Steps

1. Extend `front-end/src/app/intake/features/intake-page/intake-page.component.ts` so the reactive form and any auxiliary component state can capture optional confidential contact details plus selected evidence/file inputs without trying to serialize `File` objects as plain strings.
2. Update `front-end/src/app/intake/features/intake-page/intake-page.component.html` to add Spanish-first reviewer-only contact fields and evidence controls/copy that clearly communicate optionality, sensitivity, and how the information will be used.
3. Refine `front-end/src/app/intake/features/intake-page/intake-page.component.css` so the new sections feel intentional and coherent with the existing intake design, while preserving accessibility and readable validation/error states.
4. Wire submission from the page into the separated T01 contract and `IntakeService`, ensuring the existing success-state flow and `.token-card strong` token presentation remain unchanged.
5. Build the app to catch template, type, or file-input handling regressions before the route-level proof task.

## Must-Haves

- [ ] `/intake` exposes optional confidential-contact and evidence inputs on the existing anonymous route, with Spanish-first copy that frames them as reviewer-only and non-mandatory.
- [ ] File/evidence handling is kept separate from plain text form serialization and submits through the new separated service contract.
- [ ] The success-state token remains visibly rendered at `.token-card strong` after submission.

## Verification

- `pnpm --dir ./front-end build`
- Manually inspect the rendered `/intake` UI during local runtime to confirm the added sections are present, comprehensible in Spanish, and do not displace the token success card.

## Observability Impact

- Signals added/changed: UI validation and submission error states now cover confidential contact and evidence inputs.
- How a future agent inspects this: run the app locally, use the `/intake` route, and inspect the success state plus any validation messages around the new sections.
- Failure state exposed: template/build failures, broken file handling, or UI regressions that hide the token seam become visible before route-level proof runs.

## Inputs

- `front-end/src/app/intake/features/intake-page/intake-page.component.ts` — existing S01 reactive form and success-state controller.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — Spanish-first intake UI that must be extended rather than replaced.
- `front-end/src/app/intake/data-access/intake.service.ts` — separated persistence seam produced by T01.
- `front-end/src/app/intake/models/intake-report.model.ts` — updated intake contract from T01.

## Expected Output

- `front-end/src/app/intake/features/intake-page/intake-page.component.ts` — form state and submit wiring for confidential contact and evidence.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — Spanish-first reviewer-only contact and evidence UI on the real anonymous intake route.
- `front-end/src/app/intake/features/intake-page/intake-page.component.css` — styling support for the new intake sections without breaking the success token surface.
