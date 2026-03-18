# S04: Public live-read publication surface

**Goal:** Make the public `/actores` list and `/actores/:slug` detail routes truthfully read bounded publication data from the live Supabase publication path, with no silent demo/local fallback on the main product loop.
**Demo:** An anonymous visitor can open `/actores` and `/actores/:slug`, see publication data derived from `publication_candidates`, and inspect a public observability card that clearly reports live Supabase success or a blocked live-read state with fallback disabled.

## Must-Haves

- Public actor list reads from live Supabase publication data instead of presenting demo/local publication records as authoritative.
- Public actor detail reads bounded actor data from the same live publication seam and preserves the existing public redaction boundary.
- Public list/detail surfaces expose truthful public read telemetry including source, live-read status, blocking phase, and fallback-disabled state.
- Blocked public live reads stay generic for visitors but explicit enough for operators to tell that no silent fallback was used.
- Slice proof covers success and blocked-read behavior without regressing the reviewer publication row contract established in S03.

## Proof Level

- This slice proves: integration
- Real runtime required: no
- Human/UAT required: no

## Verification

- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --reporter=spec`
- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --reporter=spec`
- `pnpm --dir front-end run test:reviewer-moderation`
- `pnpm --dir front-end run build`

## Observability / Diagnostics

- Runtime signals: `PublicActorRecordsService` telemetry for `source`, `liveReadStatus`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, and redacted diagnostics/message.
- Inspection surfaces: public list/detail observability cards, `src/app/features/public-records/data-access/public-actor-records.service.spec.ts`, `src/app/features/public-records/public-actor-records.routes.spec.ts`, and `pnpm --dir front-end run test:reviewer-moderation`.
- Failure visibility: blocked live-read state, failing phase, fallback-disabled wording, and generic public copy that still makes the production-path failure visible.
- Redaction constraints: keep public-record fields bounded to `public-actor-record.model.ts`; never leak confidential intake/reviewer data or raw Supabase secrets/errors.

## Integration Closure

- Upstream surfaces consumed: `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` telemetry vocabulary/pattern, `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` naming conventions, `front-end/src/app/core/services/supabase.service.ts`, and the S03-preserved `publication_candidates` row shape.
- New wiring introduced in this slice: public-record service read contract, list/detail observability rendering from service telemetry, and public-route/spec alignment to the live publication seam.
- What remains before the milestone is truly usable end-to-end: S05 must still run one named rerunnable intake → moderation → publication proof plus live walkthrough against the assembled Supabase-backed loop.

## Tasks

- [x] **T01: Convert public publication reads to the live Supabase truthfulness contract** `est:1.5h`
  - Why: The service seam still allows config-driven demo branching, so the public product loop can look healthy even when live publication reads are blocked.
  - Files: `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`, `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`, `front-end/src/app/features/public-records/models/public-actor-record.model.ts`
  - Do: Refactor the public-record service to treat Supabase as the only authoritative main-path read source, report blocked live-read states instead of switching to demo/local storage, preserve the existing visible-status filtering/grouping/slug behavior and bounded public model, and add/replace service specs that prove successful `publication_candidates` reads, blocked missing-client/config/read-error behavior, no silent fallback, and bounded-public output shape. Note in the task plan that executors should load the `vercel-react-best-practices` skill only as a lightweight reference for Angular/React data-flow discipline, not for performance-driven scope expansion.
  - Verify: `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
  - Done when: service telemetry matches the M002 live-read truthfulness vocabulary, the main `/actores` read path no longer uses demo/local fallback, and service proof covers both successful and blocked public publication reads.
- [x] **T02: Render public observability truth on list/detail routes and align routed proof** `est:1.5h`
  - Why: Even with a truthful service seam, the slice is incomplete until the anonymous public pages render that truth directly and the routed/public proof stops institutionalizing demo-storage assumptions.
  - Files: `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts`, `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html`, `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts`, `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html`, `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`, `front-end/src/app/end-to-end-publication-proof.spec.ts`
  - Do: Thread the richer public telemetry directly from `PublicActorRecordsService` into the list/detail routes, update Spanish-first observability/error copy so blocked states explicitly say no demo/local fallback was used while remaining generic for visitors, keep anonymous access and bounded-public rendering intact, update routed specs to assert live-source/blocked telemetry on `/actores` and `/actores/:slug`, and realign the public-read expectations in `end-to-end-publication-proof.spec.ts` so the milestone proof no longer codifies `demo-storage` as the public source of truth. Note in the task plan that the `agent-browser` skill is relevant only if the executor chooses optional local UI verification after the required automated tests pass.
  - Verify: `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts && pnpm --dir front-end run test:reviewer-moderation && pnpm --dir front-end run build`
  - Done when: public list/detail routes render the service truth signal on both success and blocked states, routed/public proof asserts no silent fallback behavior for anonymous visitors, and cross-slice verification still confirms the S03 publication contract plus app build health.

## Files Likely Touched

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
- `front-end/src/app/features/public-records/models/public-actor-record.model.ts`
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts`
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html`
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts`
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html`
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`
- `front-end/src/app/end-to-end-publication-proof.spec.ts`
