---
estimated_steps: 5
estimated_files: 4
---

# T01: Define the bounded public actor read model and rollup proof

**Slice:** S04 — Public actor records and accusation rollups
**Milestone:** M001

## Description

Create the safe public-record contract before UI wiring. This task should introduce a dedicated public read model and service that consume only `PublicationCandidateRecord`, derive actor-level rollups for repeated accusations, and prove via focused tests that explicit status labels survive while banned detail classes never enter the public payload. Relevant skills: `analogjs/angular-skills@angular-signals` if signal-based state is useful, and `frontend-design` is not required yet.

## Steps

1. Add a `features/public-records` model file that defines public actor list/detail shapes, accusation rollup entry types, and any helper types needed for slugging and status display, explicitly limited to bounded publication-candidate fields.
2. Implement `PublicActorRecordsService` as a read-only service that loads publication candidates from the same Supabase/demo-storage seam used by S03, applies the chosen public visibility rule consistently, normalizes actor identity, groups repeated accusations into one actor record, and emits stable slugs plus explicit visible status metadata.
3. Keep the confidentiality boundary hard: do not import or read `ReviewerCaseView`, `intake-report` companion data, or raw intake narrative/address/contact/evidence fields; if helper utilities are shared, keep them publication-candidate-only.
4. Add `public-actor-records.service.spec.ts` proving actor grouping, rollup ordering/shape, and explicit status-label retention, plus negative assertions that banned fields are absent from the returned model and any serialized output fixture used in the spec.
5. Add or adjust the targeted test script only if necessary so the service spec can be executed in isolation by later tasks without relying on the flaky reviewer routed suite.

## Must-Haves

- [ ] The public read service is derived exclusively from `PublicationCandidateRecord` and bounded status metadata.
- [ ] The spec proves repeated accusations for one actor become a structured rollup and that banned fields never appear in the public model.

## Verification

- `pnpm --dir front-end test -- --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
- Inspect the spec expectations to confirm they would fail if the service exposed phone/address/family/contact/evidence/raw narrative or stopped grouping same-actor candidates.

## Observability Impact

- Signals added/changed: deterministic service output for public actor rollups and explicit empty/error-state inputs for downstream UI.
- How a future agent inspects this: run the dedicated service spec and inspect the returned public model fixtures in `public-actor-records.service.spec.ts`.
- Failure state exposed: grouping, slugging, visibility-rule, or redaction regressions fail in one focused spec instead of surfacing first in the browser.

## Inputs

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — source contract for `PublicationCandidateRecord` and public-facing status metadata from S03.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — storage seam and demo/Supabase fallback pattern to mirror without coupling to reviewer-only state.
- S03 forward intelligence: public surfaces must consume publication candidates only and must not read reviewer case views or confidential companion storage.

## Expected Output

- `front-end/src/app/features/public-records/models/public-actor-record.model.ts` — bounded public actor list/detail and accusation-rollup contract.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — grouped public-record read service using publication candidates only.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — focused proof for grouping, status visibility, and redaction boundaries.
- `front-end/package.json` — optional targeted script update if needed for isolated verification.
