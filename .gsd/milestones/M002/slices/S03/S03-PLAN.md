# S03: Reviewer persistence to live moderation data

**Goal:** Make reviewer moderation-status and publication-candidate writes persist through the live Supabase reviewer seam, surface truthful write status/failure diagnostics on case detail, and keep persisted reviewer state visible after reload.
**Demo:** From `/dashboard/cases/:caseToken`, a reviewer can save moderation status and publication candidate data, see that the write used the live Supabase path or is explicitly blocked, and still see the persisted moderation/publication state after a fresh case reload with no silent demo/local fallback.

## Must-Haves

- Reviewer moderation status changes write to `reviewer_moderation_records` through the live Supabase main path and do not silently switch to demo/local persistence.
- Reviewer publication-candidate edits write to `publication_candidates` through the live Supabase main path, keep the row shape S04 expects, and remain visible after reload.
- Reviewer write telemetry exposes source, fallback-disabled state, completed write phases, blocking phase, last action, and redacted operator diagnostics for moderation/publication persistence.
- Case-detail UI surfaces truthful live-write success/failure state using the existing observability card, including explicit no-fallback messaging on blocked writes.
- Named verification proves successful live writes, dependency-attributed blocked writes, and reload-visible persisted reviewer state through the existing reviewer gate.

## Proof Level

- This slice proves: integration
- Real runtime required: no
- Human/UAT required: no

## Verification

- `pnpm --dir front-end run test:reviewer-moderation`
- `pnpm --dir front-end run build`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- Confirm service and routed assertions cover successful live moderation/publication writes, explicit blocked live-write telemetry, no-fallback reviewer copy, and fresh reload visibility of persisted moderation/publication state.
- Confirm at least one reviewer verification asserts inspectable failure diagnostics, including the failing write/readback phase and structured no-fallback blocked-write state.

## Observability / Diagnostics

- Runtime signals: `ReviewerModerationService.telemetry()` carries live write source, fallback-disabled state, completed write phases, blocking phase, `lastAction`, selected case token, publication readiness, and redacted operator diagnostics for moderation/publication persistence.
- Inspection surfaces: case-detail observability card, `test:reviewer-moderation`, and service/routed spec assertions for save + reload flows.
- Failure visibility: blocked live writes show the failing write/readback phase and explicit no-fallback reviewer messaging instead of implying optimistic local success.
- Redaction constraints: operator diagnostics must remain structural/redacted and must not reveal confidential contact details or other sensitive intake content.

## Integration Closure

- Upstream surfaces consumed: S02 reviewer live-read seam and UI observability pattern, `SupabaseService` readiness/client seam, `ReviewerModerationService.telemetry()`, and the current reviewer case-detail forms for moderation/publication persistence.
- New wiring introduced in this slice: live-only reviewer write contract for `reviewer_moderation_records` and `publication_candidates`, plus case-detail rendering and routed proof for write truthfulness and reload-stable persistence.
- What remains before the milestone is truly usable end-to-end: S04 must read public publication data from the persisted publication candidates, and S05 must prove one full live intake → moderation → publication loop.

## Tasks

- [x] **T01: Harden the reviewer live-write contract and persistence diagnostics** `est:1.5h`
  - Why: S03 depends on the service/model seam becoming authoritative for moderation/publication writes before the UI can truthfully report save outcomes or reload-stable state.
  - Files: `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`, `front-end/package.json`
  - Do: Extend reviewer telemetry/result types with explicit live-write phases/statuses and last-action details; refactor `updateModerationStatus()` and `savePublicationCandidate()` so the main reviewer path refuses silent demo/local fallback, attributes write/readback failures across `reviewer_moderation_records` and `publication_candidates`, preserves the S04-facing publication row shape, and updates service tests for successful live writes, blocked dependency failures, partial write failure visibility, and post-write reload reading persisted moderation/publication state back through the live-read seam; keep `pnpm --dir front-end run test:reviewer-moderation` as the named fast gate.
  - Verify: `pnpm --dir front-end run test:reviewer-moderation`
  - Done when: reviewer service telemetry distinguishes live write success from blocked/partial write states, no silent demo/local path remains on moderation/publication saves, and the service spec proves persisted reviewer state survives a fresh load.
- [ ] **T02: Surface live write truth and reload persistence on case detail** `est:1.5h`
  - Why: The slice demo is only true when the reviewer can see whether a save actually hit live Supabase, where it failed if blocked, and that the saved state survives reload on the case-detail route.
  - Files: `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`, `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
  - Do: Thread the richer write telemetry through case-detail save/reload flows without inventing a parallel status surface; update the existing observability card and save feedback copy so moderation/publication actions show live source, fallback-disabled state, completed phases, blocking phase, last action, and no-fallback blocked-write wording; refresh routed reviewer workflow tests so save-moderation/save-publication actions assert truthful live-write indicators and that a revisit/reload still shows the persisted moderation/publication data.
  - Verify: `pnpm --dir front-end run test:reviewer-moderation`
  - Done when: case detail visibly reports live write success/failure using service telemetry, routed tests fail if optimistic/demo-only save behavior returns, and reviewer-visible persisted state remains after reload/navigation.
- [ ] **T03: Close the slice with build-safe reviewer persistence proof** `est:45m`
  - Why: S03 must end with a rerunnable proof surface showing the live reviewer write contract, UI observability, and reload persistence all compose cleanly in the application build.
  - Files: `front-end/package.json`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`, `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
  - Do: Reconfirm the named reviewer verification script remains the authoritative fast gate, run the full slice verification commands, and tighten only reviewer-persistence regressions exposed by the integrated pass without broadening scope beyond moderation/publication write truthfulness.
  - Verify: `pnpm --dir front-end run test:reviewer-moderation && pnpm --dir front-end run build`
  - Done when: the named reviewer gate covers successful live writes, blocked live writes, and reload-visible persisted state, and the Angular build passes without reviewer-persistence regressions.

## Files Likely Touched

- `front-end/package.json`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
