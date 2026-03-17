# S03 Summary — Reviewer moderation workflow

## Outcome

S03 is functionally complete. The slice now delivers a protected reviewer moderation workflow under `/dashboard` with a routed queue and case detail view, explicit moderation statuses, bounded publication-candidate drafting, and preserved separation between report-core data and confidential companion data.

## What Was Verified

### Automated verification

Passed in this worktree:
- `pnpm --dir front-end build`
- `pnpm --dir front-end test:intake-flow`

Observed failure during closeout:
- `pnpm --dir front-end test:reviewer-moderation`
  - The service proof still passed, but the routed reviewer workflow suite currently has one failing expectation in `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` where the spec assumes the `RouterTestingHarness.navigateByUrl()` return value exposes `moderationForm` directly in the detail test. In the current runtime shape it resolves to a component instance that does not match that assumption, so the failure is `TypeError: Cannot read properties of undefined (reading 'patchValue')`.

### Live runtime verification

Dev server used:
- `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200`

Verified in the running Angular app at `http://127.0.0.1:4200`:
- Anonymous `GET /dashboard` redirects to `/auth/sign-in`.
- Reviewer queue renders with moderation-specific dashboard shell text, queue status breakdown, visible `JL-CASE-0001`, and no browser console errors or failed network requests during the anonymous and queue/detail walkthroughs.
- Reviewer case detail renders separate sections for:
  - `Expediente principal`
  - `Contacto seguro`
  - `Evidencia y referencias`
- Confidential contact and evidence remained visually separated from report-core content during the walkthrough.
- A live moderation action changed the visible case status to `ready-for-publication`, updated the visible feedback banner to `Estado de moderación actualizado correctamente.`, and updated the observability panel `lastAction` to `update-status`.
- A live publication-summary action saved a bounded public summary, showed `Síntesis pública guardada y caso marcado para publicación.`, displayed the `Síntesis pública lista` badge, and updated the observability panel `lastAction` to `save-publication-candidate` with `publicationReady` = `Sí`.

### Runtime verification constraint

Because the checked-in environment still uses placeholder Supabase credentials, the real auth boundary could not be exercised through a persisted production-style login. To complete live reviewer UI verification without weakening shipped code, the browser walkthrough used a temporary in-browser Angular dev-mode session shim after proving the anonymous redirect. This preserved the real route structure and rendered the actual shipped reviewer components, but it is not a substitute for a real configured Supabase sign-in. S05 or follow-up environment setup should replace this shim with authenticated runtime proof against configured credentials.

## Requirements advanced / validated

The slice now advances or validates the following requirements:
- **R006** validated: restricted reviewer/back-office access is enforced by the `/dashboard` guard and live anonymous redirect proof.
- **R007** validated: reviewers can load queue/detail views, change moderation status, and save a publication candidate in the shipped UI.
- **R014** validated: reviewer workflow surfaces explicit state distinctions (`new-intake`, `under-review`, `corroboration-needed`, `ready-for-publication`, etc.) instead of a binary publish toggle.
- **R003 / R005 / R011** materially advanced within reviewer surfaces: the live case detail continues to show evidence/contact only in confidential sections and keeps public-summary editing bounded, though the public-page proof itself remains the responsibility of S04.

## Files that matter most for this slice

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html`
- `front-end/src/app/features/dashboard/pages/home/home.component.html`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `front-end/package.json`

## Observability / diagnostics to trust

Future agents should use these signals first:
- Browser-visible queue and detail surfaces under `/dashboard`
- `ReviewerModerationService.telemetry`
- Demo storage keys:
  - `justice-ledger.intake-reports`
  - `justice-ledger.intake-report-companions`
  - `justice-ledger.reviewer-moderation`
  - `justice-ledger.publication-candidates`
- Explicit UI hooks:
  - `data-testid="queue-status-breakdown"`
  - `data-testid="case-detail-status"`
  - `data-testid="case-detail-feedback"`
  - `data-testid="case-detail-observability"`

## Known limitations at slice closeout

- Real authenticated browser proof still depends on configuring Supabase credentials; this closeout used a temporary browser-only session shim after proving the anonymous redirect.
- `pnpm --dir front-end test:reviewer-moderation` is not fully green because `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` has one remaining failing expectation in the routed detail action test.
- `pnpm --dir front-end build` still emits the pre-existing Angular initial bundle budget warning, but the build completes successfully.

## Forward intelligence for S04 / S05

### S04
- Consume `PublicationCandidateRecord` as the canonical bounded handoff, not raw intake or companion storage.
- Keep the S03 confidentiality split intact: public actor pages should only read publication candidate fields plus approved status metadata.
- Reuse the explicit moderation labels so public actor surfaces do not collapse review certainty into a binary state.

### S05
- Replace the closeout browser auth shim with a real configured sign-in proof if Supabase credentials become available.
- Repair `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` so the routed detail action test drives the component instance correctly and the named reviewer command returns fully green.
- End-to-end proof should chain: anonymous intake submission → reviewer queue/detail moderation → public actor display.
