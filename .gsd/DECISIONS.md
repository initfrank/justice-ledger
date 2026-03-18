# Decisions Register

<!-- Append-only. Never edit or remove existing rows.
     To reverse a decision, add a new row that supersedes it.
     Read this file at the start of any planning or research phase. -->

| # | When | Scope | Decision | Choice | Rationale | Revisable? |
|---|------|-------|----------|--------|-----------|------------|
| D001 | M001 | arch | Restricted operator auth platform | Reuse Supabase-backed auth for admin/reviewer access | Existing scaffold already uses Supabase auth and the user wants login primarily for restricted operational access | Yes — if later operational constraints require a different auth boundary |
| D002 | M001 | pattern | Reporter identity model | Anonymous intake without normal public accounts | The primary user loop must not require ordinary account creation | No |
| D003 | M001 | pattern | Anonymous continuity method | Private case token only | The user explicitly chose token-only recovery for M001 | Yes — if later milestones require stronger recovery without harming anonymity |
| D004 | M001 | product | Public record surface in baseline | Bounded public actor record with name, municipality/city, accusation summaries or rollups, and status label | The user wants real public accountability in M001, but with a narrower and safer public surface than raw report publication | Yes — later milestones may broaden or further tighten the surface |
| D005 | M001 | safety | Publicly banned detail classes | No exact addresses, phone numbers, family details, reporter clues, or witness identity on public records | The user defined these as non-negotiable public redaction boundaries | No |
| D006 | M001 | workflow | Publication review bar in baseline | Single moderator review can approve publication | The user explicitly chose single moderator approval for M001 even though it may be tightened later | Yes — likely candidate for later tightening |
| D007 | M001 | quality | Primary product language for baseline | Spanish-first public and reporter-facing surfaces | The project targets Cuba and the user wants Spanish-first baseline behavior | Yes — English support is planned later |
| D008 | M001 | data | Optional corroboration channel | Reporter may provide confidential contact information to accelerate moderator corroboration | The user wants moderators to be able to follow up when contact is provided, without making contact mandatory | Yes |
| D009 | M002 | operability | Production-path fallback behavior | Disable silent demo/local fallback on the main intake, reviewer, and public record loop | The user wants the app to be truthful about whether live Supabase is actually working; silent fallback creates false confidence | No |
| D010 | M002 | verification | Milestone proof bar for live database work | Require named rerunnable verification plus one live end-to-end intake → moderation → publication walkthrough | Isolated query checks are not enough to prove the assembled live path is real | No |
| D011 | M002 | product | Failure visibility audience split | Keep public/reporter failure messaging generic while making operator-facing diagnostics explicit and actionable | The user wants honest failure states without turning the public UX into an operator console | Yes — if later operations need a different exposure model |
| D012 | M002/S01 | intake-contract | Intake live-write success contract | Treat required writes to `intake_reports`, `intake_report_confidential_contacts`, and `intake_report_evidence` as the success boundary; track anonymous readback availability separately and disable silent demo/local fallback on the main intake path | RLS/readback behavior can diverge from insert success, and silent fallback created false confidence about the production intake path | No |
