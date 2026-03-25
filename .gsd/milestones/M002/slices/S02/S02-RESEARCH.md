# M002/S02 — Research

**Date:** 2026-03-18

## Summary

S02 is targeted research, not a greenfield investigation. The reviewer path already has the right domain shape: `ReviewerModerationService` composes `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates` into a `ReviewerCaseView`, while the dashboard queue and case-detail pages already render telemetry and error state. The main gap is truthfulness: reviewer reads still silently fall back to demo/local storage whenever Supabase config is missing, and reviewer telemetry only reports generic `queuePhase/detailPhase/message/publicationReady` instead of a live-read source/blocking contract.

S01 established the pattern to reuse. Its intake seam separates path readiness from operation result and carries structural truth fields (`storage`, `completedPhases`, `blockingPhase`, `fallbackDisabled`, operator diagnostics) instead of letting fallback or readback ambiguity masquerade as success. S02 should apply the same idea to reviewer reads: queue/detail must use live Supabase on the main `/dashboard` loop, fail explicitly when live read dependencies are unavailable or blocked, and expose reviewer-surface source/failure indicators without leaking sensitive content.

## Recommendation

Keep the existing service/UI architecture and refactor `ReviewerModerationService` around an explicit live-read contract instead of replacing the reviewer flow. First, extend the reviewer model telemetry to include source/read readiness/failure metadata and disable silent demo/local fallback for `loadQueue()` and `loadCase()` on the main path. Then update dashboard pages to surface that truth signal clearly. Only after the contract is in place should tests be expanded to prove live-read success, blocked live-read failure, and visible reviewer observability.

This follows the S01 truthfulness pattern and respects D009/D011/D012: no silent production fallback, operator-visible diagnostics, and no redesign of the current Angular/Supabase seams.

## Implementation Landscape

### Key Files

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — primary S02 seam. Currently branches on `hasConfiguredSupabase()` and falls back to `loadCasesFromDemoStorage()` / `loadCaseFromDemoStorage()`. `loadCasesWithSupabase()` already reads the correct live tables/view (`intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, `publication_candidates`) but does so with generic error messages and no structured live-read telemetry. This file should own the new no-fallback reviewer read contract and operator diagnostics.
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — extend `ReviewerModerationTelemetry`. Right now it only exposes `queuePhase`, `detailPhase`, `selectedCaseToken`, `currentStatus`, `publicationReady`, `lastAction`, and `message`. S02 needs fields parallel to S01’s telemetry pattern: live source, fallback-disabled flag, completed read phases, blocking phase, and operator diagnostic / read-status metadata.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — queue page currently only captures thrown errors into `loadError`; it can already render service telemetry. Minimal changes should keep the component thin and map richer service telemetry into the queue page.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — reviewer queue observability surface. Today it shows queue count, queue phase, last action, and message, but it does not tell the reviewer whether data came from Supabase vs demo nor whether fallback is disabled / what dependency blocked reads. This is the main reviewer-surface truth indicator required by S02.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — case-detail page already loads `loadCase(token)` and patches forms. It should continue delegating read truth to the service; only minor UI state plumbing should be needed.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — case-detail observability surface. It currently shows `queuePhase`, `detailPhase`, `lastAction`, and `publicationReady`; S02 should add reviewer-visible source/failure truth here too.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — currently demo-storage only. It proves domain composition and separation of confidential/public fields, but it does not cover live-read truthfulness, missing-config failure, or Supabase read blocking. This should become the primary contract test for S02.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — routed UI proof for `/dashboard` and `/dashboard/cases/:caseToken`. It currently stubs telemetry with only phase/message fields. It should be updated so routed reviewer pages prove the visible source/status truth indicators and blocked reviewer-read behavior.
- `front-end/package.json` — currently exposes `test:reviewer-moderation`, but there is no named reviewer live-read verification command analogous to S01’s intake proof surface. Planner should consider adding a dedicated script if S02 needs a named rerunnable gate beyond existing route/spec coverage.
- `front-end/src/app/core/services/supabase.service.ts` — existing readiness seam; likely unchanged structurally. Reviewer live-read code should continue using this client/readiness seam rather than creating a second Supabase client path.

### Build Order

1. **Define the reviewer truthfulness contract in the model/service first.** Extend `ReviewerModerationTelemetry` and refactor `ReviewerModerationService.loadQueue/loadCase` so the main reviewer loop no longer silently switches to demo storage. This is the riskiest change and unblocks every downstream UI and test assertion.
2. **Wire truthful status into queue/detail UI second.** Once telemetry is authoritative, update `home.component.html` and `case-detail.component.html` to expose live source / failure state on reviewer surfaces without changing the moderation workflow itself.
3. **Expand service-level regression tests next.** Add fast tests for live-read success, missing-config no-fallback error, and specific blocked read phases (`intake_reports`, `intake_report_companions`, moderation rows, publication rows) so the contract is stable before routed UI work.
4. **Refresh routed reviewer specs last.** `reviewer-workflow.spec.ts` should assert the reviewer-visible truth signals in `/dashboard` and `/dashboard/cases/:caseToken`, plus the visible failure state when the live reviewer path is blocked.
5. **Optionally add a named verification script/command only if the planner wants a slice-owned rerunnable entrypoint.** Nothing in the current codebase provides reviewer-live-read verification by name yet, unlike S01.

### Verification Approach

- Fast contract gate: `pnpm --dir front-end run test:reviewer-moderation`
  - Expand it beyond routed happy-path UI to cover reviewer live-read truthfulness and observability.
- Service regression gate:
  - `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`
  - Add scenarios for:
    - live Supabase queue/detail success using stubbed Supabase responses
    - missing Supabase config / missing client causing explicit failure with fallback disabled
    - blocked read on `intake_reports`
    - blocked read on `intake_report_companions`
    - blocked read on `reviewer_moderation_records` or `publication_candidates`
- Build safety gate: `pnpm --dir front-end run build`
- Observable behaviors to confirm manually or in routed specs:
  - `/dashboard` shows reviewer queue data sourced from Supabase or an explicit failure state
  - `/dashboard/cases/:caseToken` shows reviewer case detail from the live record shape
  - reviewer observability card tells the operator the source and blocking phase, not just “error”
  - no reviewer page message implies demo/local success when the live path is missing or broken

## Constraints

- S02 owns R029 and R030 directly, but it also materially supports R035, R036, and R037 because the current reviewer loop still falls back to demo/local storage in `ReviewerModerationService`.
- The code already depends on the manually created Supabase view `intake_report_companions` (see Knowledge L001/P002). S02 should not redesign that seam; it should make failure on that seam explicit.
- Per S01 forward intelligence, downstream slices should not treat PostgREST readback/response shape as the same thing as real operation truth. For reviewer reads, this means tracking which dependency loaded or blocked rather than collapsing everything into a generic success/error bit.
- The routed reviewer tests depend on current `AuthService` diagnostics/session behavior; auth-seam churn can break reviewer workflow specs indirectly just as it did for intake.

## Common Pitfalls

- **Reusing demo fallback for “developer convenience”** — this directly violates D009/R035 on the main reviewer path and will recreate false confidence. If live reviewer reads are expected, missing config or blocked reads must fail visibly.
- **Only surfacing `queuePhase/detailPhase` without source/blocking metadata** — the current UI already shows those phases, but they do not prove live Supabase truthfulness. S02 needs structural telemetry, not prettier generic errors.
- **Treating all live reads as one monolith** — `loadCasesWithSupabase()` reads four distinct dependencies in parallel. Planner should preserve per-dependency failure attribution so operators can tell whether the break is on `intake_reports`, the `intake_report_companions` view, moderation rows, or publication rows.

## Open Risks

- The manual Supabase project may still differ from repo expectations around reviewer-authenticated read policies on one of the four reviewer dependencies, especially the `intake_report_companions` view.
- Because `loadCaseWithSupabase()` currently reloads the full queue-shaped dataset and filters in memory, any single dependency failure will block both queue and detail. That is acceptable for S02 truthfulness, but it may make diagnostics especially important.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Browser/UI verification | `agent-browser` | available |
| Complex root-cause analysis | `debug-like-expert` | available |
| Angular/React performance guidance | `react-best-practices` skill path listed in system prompt, but direct file read path used in this run did not resolve | available in catalog / path mismatch |
