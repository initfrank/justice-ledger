# Project Knowledge

Append-only register of project-specific rules, patterns, and lessons learned.
Agents read this before every unit. Add entries when you discover something worth remembering.
## Rules

| # | Scope | Rule | Why | Added |
|---|-------|------|-----|-------|
| K001 | M001/S02 | supabase url: https://caggarfggwuytfygaryl.supabase.co, supabase publishable key:sb_publishable_qo4OMPjmUIeo08M1PML6hA_tlWQNmqB, supabase secret key: sb_secret_j2jTb9StUIacQNOLZEdV5g_jJPFt2tj | — | manual |

## Patterns

| # | Pattern | Where | Notes |
|---|---------|-------|-------|
| P001 | the font end folder is the original git repo I cloned, I want the git file to be at the top level folder to be able to push front and back end folders into the cloned project | — | M001/S06 |
| P002 | current Supabase-backed M001 shape uses write tables `intake_reports`, `intake_report_confidential_contacts`, `intake_report_evidence`, reviewer/public tables `reviewer_moderation_records`, `publication_candidates`, and a read view `intake_report_companions` with RLS split between anonymous intake/public reads and authenticated reviewer access | Supabase project for justice-ledger | Added during manual schema setup after milestone closeout |
| P003 | For live intake truthfulness, separate write completion from anonymous readback availability and carry `blockingPhase`, `completedPhases`, `writeStatus`, `readbackStatus`, and `fallbackDisabled` through service telemetry | `front-end/src/app/intake/data-access/intake.service.ts` | Prevents RLS/readback mismatches from masquerading as either success or failure and gives downstream slices a reusable truthfulness seam |
| P004 | For reviewer live-read truthfulness, carry `source`, `liveReadStatus`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, and redacted operator diagnostics from the service seam into the route UI without re-deriving state from generic load errors | `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, `front-end/src/app/features/dashboard/pages/home/home.component.html`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` | Keeps blocked reviewer live reads visibly truthful even when no case content loads and prevents demo/local fallback or generic error copy from masking live-path failure |
| P005 | Reviewer write-path specs should return single-row objects only for write/readback calls and array datasets for any subsequent queue/case reload reads driven by `readReviewerDatasetFromSupabase()` | `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` | The reviewer service confirms persistence by reloading through the live-read seam after writes, so fixture call-order must switch back to dataset arrays once post-write readback hands off to queue/detail composition |
| P006 | Reviewer case-detail save UI should render write truth directly from `ReviewerModerationService.telemetry()` rather than maintaining a parallel component-local success/failure model | `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` | Reusing the service seam keeps success, blocked, and partial persistence states aligned with the authoritative live-write contract and avoids UI drift |
| P007 | Public list/detail routes should render `PublicActorRecordsService.telemetry()` directly on both success and failure branches, and public route specs should assert both visitor-safe copy and observability-card telemetry | `front-end/src/app/features/public-records/pages/actor-records-list/*`, `front-end/src/app/features/public-records/pages/actor-record-detail/*`, `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` | Keeps public source/status truth aligned with the live publication seam while preserving the split between generic visitor messaging and operator-meaningful diagnostics |

## Lessons Learned

| # | What Happened | Root Cause | Fix | Scope |
|---|--------------|------------|-----|-------|
| L001 | Reviewer Supabase reads expected `intake_report_companions` while intake writes landed in separate confidential-contact and evidence tables. | The app’s reviewer read path and intake write path were not using the same raw table seam. | Added a Supabase view `intake_report_companions` that composes the separate write tables into the shape expected by `ReviewerModerationService`. | M001 manual Supabase setup |
| L002 | The reviewer detail failure branch initially hid the blocking phase even though the service already knew it. | Error-branch UI only rendered generic failure copy, so the truthful live-read telemetry never reached the reviewer when the case failed before loading. | Keep a dedicated observability card on reviewer error branches and render service telemetry directly instead of only on success branches. | M002/S02 |
| L003 | The S05 live proof harness could not rely on a local frontend Playwright dependency when run from `front-end/` in this workspace layout. | Playwright resolves from the global `gsd-pi` install here rather than a frontend-local dependency tree, so naive module loading broke the canonical verification command. | Resolve Playwright from the Node script with `createRequire(import.meta.url).resolve('playwright')` so the single canonical proof command stays portable across this workspace package layout. | M002/S05 |
