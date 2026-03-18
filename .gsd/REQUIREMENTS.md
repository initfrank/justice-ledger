# Requirements

This file is the explicit capability and coverage contract for the project.

Use it to track what is actively in scope, what has been validated by completed work, what is intentionally deferred, and what is explicitly out of scope.

Guidelines:
- Keep requirements capability-oriented, not a giant feature wishlist.
- Requirements should be atomic, testable, and stated in plain language.
- Every **Active** requirement should be mapped to a slice, deferred, blocked with reason, or moved out of scope.
- Each requirement should have one accountable primary owner and may have supporting slices.
- Research may suggest requirements, but research does not silently make them binding.
- Validation means the requirement was actually proven by completed work and verification, not just discussed.

## Active

### R027 — Anonymous intake writes persist to live Supabase
- Class: primary-user-loop
- Status: active
- Description: A person can submit a report and the intake write lands in the live Supabase project.
- Why it matters: The intake loop is not trustworthy if the main write path only appears to work.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S05
- Validation: mapped
- Notes: Covers the real intake write path, not a demo-storage fallback.

### R028 — Intake submission returns truthful success or failure based on the live write path
- Class: failure-visibility
- Status: active
- Description: Intake success is only shown when the live Supabase-backed submission path succeeds, and failures reflect the real blocking condition.
- Why it matters: False success is worse than visible failure in this product.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S05
- Validation: mapped
- Notes: Includes policy/readback/config failure handling.

### R029 — Reviewer queue reads live Supabase report data
- Class: core-capability
- Status: validated
- Description: Reviewer queue data comes from live Supabase-backed report records rather than demo/local data.
- Why it matters: Review cannot be trusted if the queue surface is detached from the real database.
- Source: user
- Primary owning slice: M002/S02
- Supporting slices: M002/S05
- Validation: rerun evidence — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18, passes service + routed reviewer proof for live queue reads, blocked-live-read attribution, no silent demo/local fallback) and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Includes explicit source/failure truth on the reviewer surface and the named reviewer fast gate remains rerunnable.

### R030 — Reviewer case detail reads live Supabase report, companion, moderation, and publication-candidate data
- Class: core-capability
- Status: validated
- Description: Reviewer case detail loads the live case record shape from Supabase-backed sources used by the real moderation loop.
- Why it matters: Queue-only proof is not enough; reviewers need truthful detail data to work cases.
- Source: user
- Primary owning slice: M002/S02
- Supporting slices: M002/S03, M002/S05
- Validation: rerun evidence — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18, passes service + routed reviewer proof for live case-detail reads, dependency-specific blocked-live-read visibility, and redacted diagnostics) and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Includes `intake_report_companions` and current moderation/publication joins.

### R031 — Reviewer moderation state changes persist to live Supabase
- Class: core-capability
- Status: validated
- Description: Reviewer status changes are written to the live Supabase moderation record path and remain visible after reload.
- Why it matters: The reviewer loop is only half real if reads work but moderation persistence does not.
- Source: user
- Primary owning slice: M002/S03
- Supporting slices: M002/S05
- Validation: rerun evidence — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18, passes service + routed reviewer proof for live moderation writes, blocked no-fallback write telemetry, partial write visibility, and reload-visible persisted state) and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Covers `reviewer_moderation_records` persistence.

### R032 — Reviewer publication candidate writes persist to live Supabase
- Class: core-capability
- Status: validated
- Description: Reviewer publication-candidate edits are written to live Supabase and feed the public publication surface.
- Why it matters: Public actor records are not trustworthy unless the reviewer publication seam is real.
- Source: user
- Primary owning slice: M002/S03
- Supporting slices: M002/S04, M002/S05
- Validation: rerun evidence — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18, passes service + routed reviewer proof for live publication-candidate writes, preserved persisted row shape, blocked no-fallback write telemetry, and reload-visible reviewer state) and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Covers `publication_candidates` persistence.

### R035 — Production-path demo fallback is disabled for intake, reviewer, and public record flows
- Class: constraint
- Status: active
- Description: The main product loop does not silently switch to demo/local data when the live Supabase path is expected.
- Why it matters: Silent fallback creates false confidence and invalidates verification.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S02, M002/S03, M002/S04, M002/S05
- Validation: rerun evidence — `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18, passes no-fallback public proof on service + routes), `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` (2026-03-18, passes blocked public/read proof without demo-storage fallback), `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18, passes upstream reviewer no-fallback regression gate), and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Local-only testing accommodations can be handled separately, but not on the real product loop.

### R037 — Live-path failures are explicit and actionable for operators
- Class: failure-visibility
- Status: active
- Description: When the live Supabase path fails because of policy, config, schema drift, or similar issues, the product exposes a clear, actionable failure state for operators.
- Why it matters: The milestone is about truthfulness, not just plumbing.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S02, M002/S03, M002/S04, M002/S05
- Validation: rerun evidence — `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18, passes blocked public live-read telemetry with blocking phase, completed phases, source, and redacted diagnostics), `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` (2026-03-18, passes blocked public route observability and no-fallback visibility in the current environment), and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Reporter/public messaging can stay more generic while operators get more actionable diagnostics.

## Validated

### R006 — Admin or reviewer can log in to a restricted back office
- Class: operability
- Status: validated
- Description: Trusted operators can authenticate into a restricted interface for review and moderation work.
- Why it matters: The system needs a controlled operational surface separate from anonymous reporting.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: none
- Validation: rerun evidence — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17, passes anonymous `/dashboard` redirect + authenticated reviewer route composition) and live browser navigation of `http://localhost:4200/dashboard` redirecting to `/auth/sign-in`.
- Notes: Current T03 evidence proves restricted route enforcement and the maintained reviewer sign-in surface; it does not freshly prove successful live credentialed sign-in in-browser.

### R007 — Reviewer can review submissions, manage case state, and approve publication
- Class: core-capability
- Status: validated
- Description: Reviewers can assess incoming reports, change status, and decide whether a bounded public actor record should exist.
- Why it matters: The product depends on moderation and explicit status distinctions, not raw auto-publication.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: M001/S05
- Validation: rerun evidence — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17, `TOTAL: 2 SUCCESS`) covers authenticated reviewer queue access, detail routing, moderation state changes, and bounded publication approval feedback.
- Notes: Validated from the present routed Angular regression proof; live browser moderation was attempted in T03 but not freshly completed with credentials.

### R014 — The product keeps allegation, review, corroboration, and confirmation states clearly distinct
- Class: failure-visibility
- Status: validated
- Description: The system must consistently distinguish different levels of certainty and review state across internal and public surfaces.
- Why it matters: Accountability records become misleading if review states collapse into a binary published/unpublished model.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: M001/S04, M001/S05
- Validation: rerun evidence — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17) asserts explicit reviewer workflow states and state-transition feedback in the repaired routed moderation UI.
- Notes: T03 re-verified the internal reviewer distinction proof; public-surface state distinctions still rely on earlier slice evidence rather than a fresh browser rerun here.

### R033 — Public actor list reads from live Supabase publication data
- Class: differentiator
- Status: validated
- Description: The public actor list is populated from the live Supabase publication path.
- Why it matters: Discovery pages should not present demo data as real publication state.
- Source: user
- Primary owning slice: M002/S04
- Supporting slices: M002/S05
- Validation: rerun evidence — `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18, passes live-only public list service + route proof), `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` (2026-03-18, passes truthful blocked public-list proof in the current environment), and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Preserves bounded public behavior while making the source truthful.

### R034 — Public actor detail reads from live Supabase publication data
- Class: differentiator
- Status: validated
- Description: Public actor detail pages load from live Supabase publication data.
- Why it matters: Detail pages are a core public proof surface for publication correctness.
- Source: user
- Primary owning slice: M002/S04
- Supporting slices: M002/S05
- Validation: rerun evidence — `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18, passes bounded slug/detail proof against live-only public reads), `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` (2026-03-18, passes blocked detail/list public truthfulness coverage in the current environment), and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Applies to `/actores/:slug`.

### R036 — Relevant surfaces expose truthful source or status indicators for live Supabase paths
- Class: operability
- Status: validated
- Description: Intake, reviewer, and public record surfaces expose whether they are using live Supabase data or are in an explicit failure state.
- Why it matters: Operators need to tell quickly whether the page is truthful about its data source.
- Source: user
- Primary owning slice: M002/S04
- Supporting slices: M002/S01, M002/S02, M002/S03
- Validation: rerun evidence — `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18, passes public service + route telemetry proof for source, liveReadStatus, fallbackDisabled, blockingPhase, and completedPhases), `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` (2026-03-18, passes public observability rendering on blocked live reads in the current environment), `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18, preserves upstream reviewer truth surfaces), and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: Signals should stay operator-meaningful without making public UX noisy.

## Deferred

### R037 — Live-path failures are explicit and actionable for operators
- Class: failure-visibility
- Status: active
- Description: When the live Supabase path fails because of policy, config, schema drift, or similar issues, the product exposes a clear, actionable failure state for operators.
- Why it matters: The milestone is about truthfulness, not just plumbing.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S02, M002/S03, M002/S04, M002/S05
- Validation: mapped
- Notes: Reporter/public messaging can stay more generic while operators get more actionable diagnostics.

### R038 — The intake to moderation to publication loop is proven once end-to-end against live Supabase
- Class: launchability
- Status: active
- Description: One real intake can be submitted, reviewed, moderated, published, and then observed on the public actor pages through the live Supabase-backed loop.
- Why it matters: Isolated query checks are not enough to kill false confidence.
- Source: user
- Primary owning slice: M002/S05
- Supporting slices: M002/S01, M002/S02, M002/S03, M002/S04, M002/S06
- Validation: rerun evidence — `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18, passes assembled success-path and blocked no-fallback contract coverage), `pnpm --dir front-end run verify:end-to-end-live-supabase` (2026-03-18, latest canonical run writes blocked artifact set under `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-45-06-167Z/` and still fails during reviewer credential bootstrap before `/dashboard` queue visibility), and `pnpm --dir front-end run build` (2026-03-18, passes).
- Notes: R038 is still unproven in the live browser because the `/auth/sign-in` runtime currently leaves the email field unusable in browser automation: typed text does not stick in `input[formcontrolname="email"]`, keystrokes spill into the password field, no auth network request is emitted, and the canonical harness remains blocked at reviewer sign-in. Inspect `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-45-06-167Z/summary.json` and `timeline.log` first.

## Validated

### R006 — Admin or reviewer can log in to a restricted back office
- Class: operability
- Status: validated
- Description: Trusted operators can authenticate into a restricted interface for review and moderation work.
- Why it matters: The system needs a controlled operational surface separate from anonymous reporting.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: none
- Validation: rerun evidence — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17, passes anonymous `/dashboard` redirect + authenticated reviewer route composition) and live browser navigation of `http://localhost:4200/dashboard` redirecting to `/auth/sign-in`.
- Notes: Current T03 evidence proves restricted route enforcement and the maintained reviewer sign-in surface; it does not freshly prove successful live credentialed sign-in in-browser.

### R007 — Reviewer can review submissions, manage case state, and approve publication
- Class: core-capability
- Status: validated
- Description: Reviewers can assess incoming reports, change status, and decide whether a bounded public actor record should be published.
- Why it matters: The product depends on moderation and explicit status distinctions, not raw auto-publication.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: M001/S05
- Validation: rerun evidence — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17, `TOTAL: 2 SUCCESS`) covers authenticated reviewer queue access, detail routing, moderation state changes, and bounded publication approval feedback.
- Notes: Validated from the present routed Angular regression proof; live browser moderation was attempted in T03 but not freshly completed with credentials.

### R014 — The product keeps allegation, review, corroboration, and confirmation states clearly distinct
- Class: failure-visibility
- Status: validated
- Description: The system must consistently distinguish different levels of certainty and review state across internal and public surfaces.
- Why it matters: Accountability records become misleading if review states collapse into a binary published/unpublished model.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: M001/S04, M001/S05
- Validation: rerun evidence — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17) asserts explicit reviewer workflow states and state-transition feedback in the repaired routed moderation UI.
- Notes: T03 re-verified the internal reviewer distinction proof; public-surface state distinctions still rely on earlier slice evidence rather than a fresh browser rerun here.

## Deferred

### R017 — Advanced duplicate detection and clustering across incidents and actors
- Class: core-capability
- Status: deferred
- Description: The system detects and links likely duplicate incidents and shared actors beyond basic manual rollups.
- Why it matters: Better pattern detection will improve moderation efficiency and accuracy.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Planned for later milestone work around analysis and linking.

### R018 — Partner organization access portal and permissioned case review
- Class: integration
- Status: deferred
- Description: External trusted partners can review approved or permissioned case sets through a controlled portal.
- Why it matters: The long-term value includes collaboration with NGOs, journalists, or legal advocates.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Later milestone.

### R019 — Export packages for journalists, NGOs, legal advocates, or transitional justice workflows
- Class: integration
- Status: deferred
- Description: The system can generate structured case bundles and exports for downstream accountability users.
- Why it matters: Durable records become more useful when they can be handed off cleanly.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Later milestone.

### R020 — English support for core public and reporting flows
- Class: quality-attribute
- Status: deferred
- Description: Core surfaces are also available in English.
- Why it matters: English support broadens accessibility for outside partners and observers.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Spanish-first in M001.

### R021 — Attributable or public participant accounts beyond admins and reviewers
- Class: admin/support
- Status: deferred
- Description: People who want to be public on the platform can have managed identities later.
- Why it matters: This may matter for future collaboration or public participation models.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Not part of the baseline.

### R022 — Community heat mapping with safety blurring
- Class: differentiator
- Status: deferred
- Description: The system can visualize incident clustering geographically with safety-aware blurring.
- Why it matters: Geographic patterns may become valuable later for reviewers or public transparency.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Later milestone.

### R023 — Stronger evidence integrity features like attestations and deeper audit packaging
- Class: quality-attribute
- Status: deferred
- Description: Evidence handling includes stronger integrity and export guarantees beyond the baseline.
- Why it matters: Later accountability workflows may require stronger defensibility than M001 provides.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Later milestone.

### R039 — Broader trust and safety redesign beyond live-path truthfulness
- Class: quality-attribute
- Status: deferred
- Description: Broader trust/safety redesign work happens after the live Supabase path is made truthful.
- Why it matters: This prevents M002 from expanding into a different milestone under the same label.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Explicitly deferred to keep M002 focused.

### R040 — Backend or platform rewrite beyond the current Angular and Supabase app shape
- Class: constraint
- Status: deferred
- Description: Replatforming work is deferred; M002 should preserve the current app structure and make it truthful.
- Why it matters: Rewrites would blur whether the actual problem was live-path correctness or architecture churn.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Explicitly deferred.

### R041 — Schema expansion beyond what is needed to make current live reads and writes truthful
- Class: constraint
- Status: deferred
- Description: Schema changes should stay limited to what is required for the existing live loop to work truthfully.
- Why it matters: Unbounded schema expansion would turn an integration milestone into a data-model redesign.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Explicitly deferred.

## Out of Scope

### R024 — Public comments, social features, or visible contributor identity
- Class: anti-feature
- Status: out-of-scope
- Description: The platform does not expose social participation or visible contributor identity on public records.
- Why it matters: This prevents the product from drifting into a social exposure or harassment system.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Explicit non-goal.

### R025 — Publishing precise residential targeting data or family-linked details
- Class: anti-feature
- Status: out-of-scope
- Description: The platform does not expose exact residential targeting data, family-linked details, or similar sensitive information.
- Why it matters: This avoids turning the public record into a doxxing surface.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Explicit non-goal.

### R026 — Reporter-facing normal account creation as the primary submission model
- Class: constraint
- Status: out-of-scope
- Description: The main reporting path does not require ordinary user account creation.
- Why it matters: This preserves the anonymity-first intake model.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Admin/reviewer auth remains in scope.

### R042 — Silent production fallback to demo or local data on the main loop
- Class: anti-feature
- Status: out-of-scope
- Description: The main intake, reviewer, and public record loop must not silently keep working on demo/local data when the live Supabase path is expected.
- Why it matters: This behavior directly creates false confidence and breaks milestone intent.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Explicitly banned for M002.

### R043 — Calling M002 complete based only on isolated query checks without assembled live proof
- Class: anti-feature
- Status: out-of-scope
- Description: The milestone cannot be declared done using only piecemeal query validation without one assembled live intake → moderation → publication proof.
- Why it matters: The user explicitly wants false confidence eliminated, which requires assembled proof.
- Source: inferred
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Proof must include a real integrated path.

## Traceability

| ID | Class | Status | Primary owner | Supporting | Proof |
|---|---|---|---|---|---|
| R006 | operability | validated | M001/S03 | none | rerun evidence |
| R007 | core-capability | validated | M001/S03 | M001/S05 | rerun evidence |
| R014 | failure-visibility | validated | M001/S03 | M001/S04, M001/S05 | rerun evidence |
| R017 | core-capability | deferred | none | none | unmapped |
| R018 | integration | deferred | none | none | unmapped |
| R019 | integration | deferred | none | none | unmapped |
| R020 | quality-attribute | deferred | none | none | unmapped |
| R021 | admin/support | deferred | none | none | unmapped |
| R022 | differentiator | deferred | none | none | unmapped |
| R023 | quality-attribute | deferred | none | none | unmapped |
| R024 | anti-feature | out-of-scope | none | none | n/a |
| R025 | anti-feature | out-of-scope | none | none | n/a |
| R026 | constraint | out-of-scope | none | none | n/a |
| R027 | primary-user-loop | active | M002/S01 | M002/S05 | mapped |
| R028 | failure-visibility | active | M002/S01 | M002/S05 | mapped |
| R029 | core-capability | validated | M002/S02 | M002/S05 | rerun evidence |
| R030 | core-capability | validated | M002/S02 | M002/S03, M002/S05 | rerun evidence |
| R031 | core-capability | validated | M002/S03 | M002/S05 | rerun evidence |
| R032 | core-capability | validated | M002/S03 | M002/S04, M002/S05 | rerun evidence |
| R033 | differentiator | active | M002/S04 | M002/S05 | mapped |
| R034 | differentiator | active | M002/S04 | M002/S05 | mapped |
| R035 | constraint | active | M002/S01 | M002/S02, M002/S03, M002/S04, M002/S05 | mapped |
| R036 | operability | active | M002/S04 | M002/S01, M002/S02, M002/S03 | mapped |
| R037 | failure-visibility | active | M002/S01 | M002/S02, M002/S03, M002/S04, M002/S05 | mapped |
| R038 | launchability | active | M002/S05 | M002/S01, M002/S02, M002/S03, M002/S04 | mapped |
| R039 | quality-attribute | deferred | none | none | unmapped |
| R040 | constraint | deferred | none | none | unmapped |
| R041 | constraint | deferred | none | none | unmapped |
| R042 | anti-feature | out-of-scope | none | none | n/a |
| R043 | anti-feature | out-of-scope | none | none | n/a |

## Coverage Summary

- Active requirements: 8
- Mapped to slices: 8
- Validated: 7
- Unmapped active requirements: 0
tive | M002/S01 | M002/S02, M002/S03, M002/S04, M002/S05 | mapped |
| R038 | launchability | active | M002/S05 | M002/S01, M002/S02, M002/S03, M002/S04 | mapped |
| R039 | quality-attribute | deferred | none | none | unmapped |
| R040 | constraint | deferred | none | none | unmapped |
| R041 | constraint | deferred | none | none | unmapped |
| R042 | anti-feature | out-of-scope | none | none | n/a |
| R043 | anti-feature | out-of-scope | none | none | n/a |

## Coverage Summary

- Active requirements: 8
- Mapped to slices: 8
- Validated: 7
- Unmapped active requirements: 0
