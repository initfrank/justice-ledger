# S07: Reviewer workflow regression repair and closeout reconciliation

**Goal:** Restore a real routed reviewer moderation proof in the current Angular app, then reconcile milestone evidence and requirement status so M001 closeout reflects only rerun, credible authenticated reviewer behavior.
**Demo:** An executor can run the repaired reviewer moderation regression tests, verify the restricted `/dashboard` reviewer flow still works behind `privateGuard`, and update milestone artifacts/requirements to match the evidence actually rerun in this repository.

## Must-Haves

- The placeholder dashboard is replaced or repurposed into a real reviewer queue/detail workflow with explicit case states and publication approval behavior behind the existing restricted route boundary.
- Automated regression proof exists in-repo for reviewer routing, authenticated moderation actions, and visible status/publication feedback.
- S06/S07 closeout artifacts and requirement metadata are rewritten from rerun evidence instead of inherited slice prose.
- Requirements R006, R007, R014, R015, and R016 are explicitly advanced and only marked validated when backed by current verification evidence.

## Proof Level

- This slice proves: final-assembly
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `cd front-end && pnpm test -- --watch=false --include src/app/features/dashboard/reviewer-workflow.spec.ts`
- `cd front-end && pnpm run build`
- Live browser check against the running app confirming anonymous `/dashboard` redirects to `/auth/sign-in`, authenticated reviewer access reaches the repaired moderation UI, and queue → detail → status/publication flow is operable with visible state distinctions
- Artifact reconciliation check: `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md`, `.gsd/milestones/M001/slices/S07/S07-SUMMARY.md`, `.gsd/milestones/M001/slices/S07/S07-ASSESSMENT.md`, and `.gsd/REQUIREMENTS.md` all cite only rerun commands/browser checks from this repo state

## Observability / Diagnostics

- Runtime signals: reviewer queue empty/error/loading states, case status transition feedback, publication-save confirmation, auth redirect behavior, and test assertions for route guards plus moderation state changes
- Inspection surfaces: `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, dashboard reviewer UI state, `pnpm test -- --watch=false --include src/app/features/dashboard/reviewer-workflow.spec.ts`, `pnpm run build`, and slice summary/assessment artifacts
- Failure visibility: failing routed reviewer spec, visible auth redirect mismatch, missing status transition or publication feedback in the reviewer UI, and artifact citations that do not match rerun evidence
- Redaction constraints: do not add real secrets or leak confidential reporter/contact details into tests, fixtures, summaries, or requirement validation notes

## Integration Closure

- Upstream surfaces consumed: `front-end/src/app/app.routes.ts`, `front-end/src/app/core/guards/auth.guard.ts`, `front-end/src/app/core/auth/data-access/auth.service.ts`, `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts`, existing dashboard layout/pages, and milestone artifacts under `.gsd/milestones/M001`
- New wiring introduced in this slice: restricted dashboard child routes are rewired from template placeholders to reviewer moderation screens, reviewer data/state seams are attached to the existing dashboard shell, and milestone evidence/requirement metadata is reconnected to rerun test + runtime proof
- What remains before the milestone is truly usable end-to-end: nothing if the repaired reviewer proof passes, live verification confirms the authenticated moderation route, and reconciliation artifacts truthfully capture remaining limitations; otherwise milestone closeout must explicitly state any unrecovered gap

## Tasks

- [x] **T01: Rebuild the restricted reviewer workflow and route wiring** `est:2h`
  - Why: The repo still exposes placeholder dashboard routes and content, so the slice cannot credibly satisfy R006, R007, or R014 until the restricted reviewer queue/detail workflow exists again behind `privateGuard`.
  - Files: `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts`, `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html`, `front-end/src/app/features/dashboard/pages/home/home.component.ts`, `front-end/src/app/features/dashboard/pages/home/home.component.html`, `front-end/src/app/features/dashboard/pages/home/home.component.spec.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
  - Do: Replace `home/analytics/settings` placeholder routing with reviewer moderation routes while preserving the existing `/dashboard` + `privateGuard` auth boundary; convert the current home page into a reviewer queue surface with explicit allegation/review/corroboration/confirmation-style statuses; add a case-detail page and reviewer moderation service/model seam that supports loading a case, changing status, and approving bounded publication; keep test data and UI copy safe and non-identifying; note in the task plan that executors should load the `test` skill for Angular/Karma alignment.
  - Verify: `cd front-end && pnpm test -- --watch=false --include src/app/features/dashboard/pages/home/home.component.spec.ts`
  - Done when: The restricted dashboard renders reviewer-focused navigation/content, a case-detail route exists and can represent moderation actions, and the queue/detail surfaces visibly preserve distinct case states needed for reviewer work.
- [x] **T02: Add routed reviewer regression proof for auth, moderation, and publication feedback** `est:90m`
  - Why: S07 exists to repair the reviewer workflow regression proof; without a named routed spec covering redirects and moderation actions, R006/R007/R014 remain narrative only.
  - Files: `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, `front-end/src/app/app.routes.ts`, `front-end/src/app/core/guards/auth.guard.ts`, `front-end/src/app/core/auth/data-access/auth.service.ts`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, `front-end/package.json`
  - Do: Add a focused Jasmine/Karma regression spec that exercises anonymous `/dashboard` redirect behavior, authenticated access to the reviewer queue, navigation into case detail, explicit status transition UI, and publication approval feedback; stub auth and moderation seams in tests rather than weakening real routing; if needed, add or document a dedicated package script such as `test:reviewer-moderation` pointing at the named spec so future agents can rerun the proof quickly; note in the task plan that executors should load the `test` skill and may consult `debug-like-expert` only if the routed spec is unexpectedly brittle.
  - Verify: `cd front-end && pnpm test -- --watch=false --include src/app/features/dashboard/reviewer-workflow.spec.ts`
  - Done when: The routed reviewer regression spec passes and fails for the intended guard/workflow regressions, giving a stable proof surface for restricted reviewer access and moderation behavior.
- [ ] **T03: Reconcile milestone evidence, requirement statuses, and closeout narrative from rerun proof** `est:75m`
  - Why: The current milestone artifacts overstate prior completion, so S07 must rewrite closeout evidence after code/tests are real in order to advance R015 and R016 credibly.
  - Files: `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md`, `.gsd/milestones/M001/slices/S07/S07-SUMMARY.md`, `.gsd/milestones/M001/slices/S07/S07-ASSESSMENT.md`, `.gsd/REQUIREMENTS.md`, `.gsd/milestones/M001/M001-ROADMAP.md`, `.gsd/STATE.md`
  - Do: Re-run the repaired reviewer proof plus the build and live browser checks documented at slice level; replace the S06 placeholder summary with a real compressed summary grounded in task outputs or explicitly bounded recovery evidence; write S07 summary and assessment capturing what was repaired, what was verified, and any remaining limits; update requirement records for R006, R007, R014, R015, and R016 only if current commands/browser evidence justify validation; reconcile roadmap/closeout language so it matches the present repo truth and leaves no inherited false-completion claims; note in the task plan that no requirement should move to validated without explicit command/browser citations.
  - Verify: `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md`, `.gsd/milestones/M001/slices/S07/S07-SUMMARY.md`, `.gsd/milestones/M001/slices/S07/S07-ASSESSMENT.md`, and `.gsd/REQUIREMENTS.md` each contain evidence-backed language consistent with the rerun verification list
  - Done when: Closeout artifacts and requirement statuses are internally consistent, cite only rerun evidence from the repaired workflow, and leave milestone M001 ready for truthful seal or explicit residual-gap callout.

## Files Likely Touched

- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts`
- `front-end/src/app/features/dashboard/pages/home/home.component.ts`
- `front-end/src/app/features/dashboard/pages/home/home.component.html`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md`
- `.gsd/milestones/M001/slices/S07/S07-SUMMARY.md`
- `.gsd/milestones/M001/slices/S07/S07-ASSESSMENT.md`
- `.gsd/REQUIREMENTS.md`
- `.gsd/STATE.md`
