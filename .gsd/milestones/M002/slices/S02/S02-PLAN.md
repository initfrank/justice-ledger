# S02: Reviewer live-read surface

**Goal:** Make the reviewer queue and case-detail surfaces truthfully read from the live Supabase-backed moderation dataset, fail explicitly when live reviewer dependencies are unavailable, and expose reviewer-visible source/blocking diagnostics without leaking sensitive content.
**Demo:** Opening `/dashboard` and `/dashboard/cases/:caseToken` shows data sourced from live Supabase-backed reviewer records or an explicit live-read failure state, with no silent demo/local fallback on the main reviewer path.

## Must-Haves

- Reviewer queue reads come from the real Supabase-backed reviewer dataset on the main path and do not silently switch to demo/local storage.
- Reviewer case detail uses the live case record shape from `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates`.
- Reviewer telemetry exposes live source, fallback-disabled state, completed read phases, blocking phase, and actionable operator diagnostics.
- Dashboard queue and case-detail UIs surface truthful live-read status/failure state without exposing confidential-contact content.
- Named verification proves both live-read truthfulness and failure visibility for service and routed reviewer surfaces.

## Proof Level

- This slice proves: integration
- Real runtime required: no
- Human/UAT required: no

## Verification

- `pnpm --dir front-end run test:reviewer-moderation`
- `pnpm --dir front-end run build`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- Confirm reviewer failure-path assertions cover explicit blocked live reads, including source/fallback-disabled/blocking-phase telemetry and redacted operator diagnostics.

## Observability / Diagnostics

- Runtime signals: `ReviewerModerationService.telemetry()` carries reviewer live-read source, fallback-disabled state, completed phases, blocking phase, selected case token, publication readiness, and operator diagnostic metadata.
- Inspection surfaces: dashboard home/detail observability cards, `test:reviewer-moderation`, and service/routed spec assertions.
- Failure visibility: reviewer surfaces show explicit blocked-live-read state with the failing dependency phase instead of implying demo/local success.
- Redaction constraints: operator diagnostics must stay structural and must not reveal confidential contact details or other sensitive intake content.

## Integration Closure

- Upstream surfaces consumed: S01 live-truthfulness pattern, `SupabaseService` readiness/client seam, reviewer dashboard route/auth wiring, and the existing reviewer domain composition across `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates`.
- New wiring introduced in this slice: reviewer service live-read contract plus dashboard queue/detail rendering of source/blocking truth signals and the named reviewer verification script entrypoint in `front-end/package.json` if needed.
- What remains before the milestone is truly usable end-to-end: reviewer moderation writes in S03, public publication reads in S04, and full live-loop proof in S05.

## Tasks

- [x] **T01: Harden the reviewer live-read contract and service diagnostics** `est:1.5h`
  - Why: S02 depends on the service/model seam becoming authoritative before UI or routed tests can truthfully report reviewer live-read state.
  - Files: `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`, `front-end/package.json`
  - Do: Extend reviewer telemetry/result types to mirror the S01 truthfulness pattern for reads; refactor `loadQueue()` and `loadCase()` so the main reviewer path refuses silent demo/local fallback when live Supabase is expected; preserve per-dependency attribution across `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates`; add service tests for live-read success, missing-config no-fallback failure, and blocked dependency phases; add or refresh a named reviewer verification command in `front-end/package.json` if the existing `test:reviewer-moderation` script does not already serve as the slice-owned gate.
  - Verify: `pnpm --dir front-end run test:reviewer-moderation`
  - Done when: service telemetry and result contracts can distinguish live success from blocked live reads, no silent demo/local path remains on the main reviewer read flow, and the service spec covers both success and dependency-specific failure states.
- [x] **T02: Surface reviewer live-read truth on dashboard queue and case detail** `est:1.5h`
  - Why: The slice demo is only true when reviewer pages visibly communicate whether they are reading live Supabase data or are blocked, not just when the service knows it.
  - Files: `front-end/src/app/features/dashboard/pages/home/home.component.ts`, `front-end/src/app/features/dashboard/pages/home/home.component.html`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`, `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
  - Do: Thread the richer reviewer telemetry through the home and case-detail page components; update the observability cards/copy so the reviewer can see live source, fallback-disabled state, blocking phase, and actionable failure context without exposing confidential contact data; refresh routed reviewer workflow tests so `/dashboard` and `/dashboard/cases/:caseToken` assert truthful live-source indicators on success and explicit blocked-live-read state on failure.
  - Verify: `pnpm --dir front-end run test:reviewer-moderation`
  - Done when: both reviewer routes render truthful source/failure indicators tied to service telemetry and routed specs fail if the UI regresses back to generic phase-only messaging or implied demo success.
- [x] **T03: Close the slice with build-safe reviewer verification** `est:45m`
  - Why: S02 must end with a rerunnable proof surface showing the reviewer live-read contract and UI still compose cleanly in the application build.
  - Files: `front-end/package.json`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`, `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
  - Do: Finalize any script naming/documentation needed so reviewer live-read verification is rerunnable by name, run the slice verification commands, and tighten any remaining spec/build issues uncovered by the integrated pass without broadening scope beyond reviewer live-read truthfulness.
  - Verify: `pnpm --dir front-end run test:reviewer-moderation && pnpm --dir front-end run build`
  - Done when: the reviewer verification command is the authoritative fast gate for S02, the Angular build passes, and the final proof covers both happy-path live-read truth and explicit failure visibility.

## Files Likely Touched

- `front-end/package.json`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`
- `front-end/src/app/features/dashboard/pages/home/home.component.ts`
- `front-end/src/app/features/dashboard/pages/home/home.component.html`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
