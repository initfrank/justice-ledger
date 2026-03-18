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

## Lessons Learned

| # | What Happened | Root Cause | Fix | Scope |
|---|--------------|------------|-----|-------|
| L001 | Reviewer Supabase reads expected `intake_report_companions` while intake writes landed in separate confidential-contact and evidence tables. | The app’s reviewer read path and intake write path were not using the same raw table seam. | Added a Supabase view `intake_report_companions` that composes the separate write tables into the shape expected by `ReviewerModerationService`. | M001 manual Supabase setup |
