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
- Notes: Slice proof establishes the truthful live-write contract and no-fallback posture, but milestone closeout still lacks a fresh successful assembled live browser submission artifact.

### R028 — Intake submission returns truthful success or failure based on the live write path
- Class: failure-visibility
- Status: active
- Description: Intake success is only shown when the live Supabase-backed submission path succeeds, and failures reflect the real blocking condition.
- Why it matters: False success is worse than visible failure in this product.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S05
- Validation: mapped
- Notes: Includes policy/readback/config failure handling; slice proof is strong, but the milestone’s assembled live walkthrough remains blocked before final integrated acceptance.

### R035 — Production-path demo fallback is disabled for intake, reviewer, and public record flows
- Class: constraint
- Status: active
- Description: The main product loop does not silently switch to demo/local data when the live Supabase path is expected.
- Why it matters: Silent fallback creates false confidence and invalidates verification.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S02, M002/S03, M002/S04, M002/S05
- Validation: mapped
- Notes: No-fallback behavior is already re-proven in slice-level tests and remains an active contract until the assembled live walkthrough closes successfully.

### R037 — Live-path failures are explicit and actionable for operators
- Class: failure-visibility
- Status: active
- Description: When the live Supabase path fails because of policy, config, schema drift, or similar issues, the product exposes a clear, actionable failure state for operators.
- Why it matters: The milestone is about truthfulness, not just plumbing.
- Source: user
- Primary owning slice: M002/S01
- Supporting slices: M002/S02, M002/S03, M002/S04, M002/S05
- Validation: mapped
- Notes: Reporter/public messaging can stay more generic while operators get more actionable diagnostics. The current canonical artifact set demonstrates this behavior, but the requirement remains open with the blocked assembled proof bar.

### R038 — The intake to moderation to publication loop is proven once end-to-end against live Supabase
- Class: launchability
- Status: active
- Description: One real intake can be submitted, reviewed, moderated, published, and then observed on the public actor pages through the live Supabase-backed loop.
- Why it matters: Isolated query checks are not enough to kill false confidence.
- Source: user
- Primary owning slice: M002/S05
- Supporting slices: M002/S01, M002/S02, M002/S03, M002/S04, M002/S06
- Validation: mapped
- Notes: Still blocked by the `/auth/sign-in` reviewer bootstrap defect documented in the latest canonical artifact set.

### R044 — The app has a coherent whole-product visual system
- Class: core-capability
- Status: active
- Description: Public, intake, auth, and reviewer surfaces share a sober, modern, non-futuristic visual language instead of feeling like separate styling islands.
- Why it matters: The product’s trustworthiness depends on visual coherence across its core flows.
- Source: user
- Primary owning slice: M003/S01
- Supporting slices: M003/S02, M003/S03, M003/S04, M003/S05
- Validation: mapped
- Notes: This is a whole-app requirement, not a single-page facelift.

### R045 — UI/UX design changes use reusable patterns rather than one-off repainting
- Class: quality-attribute
- Status: active
- Description: The redesign introduces shared tokens, component treatments, and layout conventions that later milestones can inherit cleanly.
- Why it matters: A page-by-page repaint would not hold up as the product grows.
- Source: user
- Primary owning slice: M003/S01
- Supporting slices: M003/S05
- Validation: mapped
- Notes: Use `ui-ux-pro-max` as the default skill for UI/UX design work.

### R046 — Public-facing routes feel sober, structured, and modern without looking futuristic
- Class: differentiator
- Status: active
- Description: The landing page, archive, and public detail surfaces should feel serious, trustworthy, and readable, with stronger hierarchy and calmer presentation.
- Why it matters: These routes shape first trust and public legibility.
- Source: user
- Primary owning slice: M003/S02
- Supporting slices: M003/S05
- Validation: mapped
- Notes: Explicitly avoid neon, glass-heavy, sci-fi, or overly high-tech styling signals.

### R047 — The intake experience is easier to read and complete
- Class: primary-user-loop
- Status: active
- Description: The intake flow should present hierarchy, guidance, optional sections, and feedback in a calmer and clearer way that reduces friction without weakening safety cues.
- Why it matters: The intake route is the main reporter-facing action and carries the most emotional and cognitive load.
- Source: user
- Primary owning slice: M003/S03
- Supporting slices: M003/S05
- Validation: mapped
- Notes: Includes layout, typography, spacing, form treatment, and section behavior.

### R048 — Reviewer auth and dashboard surfaces match the redesigned product language
- Class: operability
- Status: active
- Description: Reviewer-facing routes should feel like part of the same product as the public and intake surfaces while remaining sober and work-oriented.
- Why it matters: Internal trust and usability matter too; the redesign should not stop at the public shell.
- Source: user
- Primary owning slice: M003/S04
- Supporting slices: M003/S05
- Validation: mapped
- Notes: Consistency should not erase the reviewer workspace’s utilitarian clarity.

### R049 — M003 can be closed with substantive static verification
- Class: launchability
- Status: active
- Description: The redesign milestone can close on artifact, build, and route-level substantive proof without requiring a fresh live end-to-end browser walkthrough.
- Why it matters: The user explicitly chose a lighter proof bar for this milestone.
- Source: user
- Primary owning slice: M003/S05
- Supporting slices: M003/S01, M003/S02, M003/S03, M003/S04
- Validation: mapped
- Notes: Static proof still needs to show real applied redesign work across the major routes.

## Validated

### R006 — Admin or reviewer can log in to a restricted back office
- Class: operability
- Status: validated
- Description: Trusted operators can authenticate into a restricted interface for review and moderation work.
- Why it matters: The system needs a controlled operational surface separate from anonymous reporting.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: none
- Validation: validated
- Notes: Current evidence proves restricted route enforcement and the maintained reviewer sign-in surface; it does not freshly prove successful live credentialed sign-in in-browser.

### R007 — Reviewer can review submissions, manage case state, and approve publication
- Class: core-capability
- Status: validated
- Description: Reviewers can assess incoming reports, change status, and decide whether a bounded public actor record should be published.
- Why it matters: The product depends on moderation and explicit status distinctions, not raw auto-publication.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: M001/S05
- Validation: validated
- Notes: Validated from the present routed Angular regression proof; live browser moderation was attempted in T03 but not freshly completed with credentials.

### R014 — The product keeps allegation, review, corroboration, and confirmation states clearly distinct
- Class: failure-visibility
- Status: validated
- Description: The system must consistently distinguish different levels of certainty and review state across internal and public surfaces.
- Why it matters: Accountability records become misleading if review states collapse into a binary published/unpublished model.
- Source: user
- Primary owning slice: M001/S03
- Supporting slices: M001/S04, M001/S05
- Validation: validated
- Notes: Public and reviewer state distinctions are already part of the product contract.

### R029 — Reviewer queue reads live Supabase report data
- Class: core-capability
- Status: validated
- Description: Reviewer queue data comes from live Supabase-backed report records rather than demo/local data.
- Why it matters: Review cannot be trusted if the queue surface is detached from the real database.
- Source: user
- Primary owning slice: M002/S02
- Supporting slices: M002/S05
- Validation: validated
- Notes: Includes explicit source/failure truth on the reviewer surface and a rerunnable reviewer fast gate.

### R030 — Reviewer case detail reads live Supabase report, companion, moderation, and publication-candidate data
- Class: core-capability
- Status: validated
- Description: Reviewer case detail loads the live case record shape from Supabase-backed sources used by the real moderation loop.
- Why it matters: Queue-only proof is not enough; reviewers need truthful detail data to work cases.
- Source: user
- Primary owning slice: M002/S02
- Supporting slices: M002/S03, M002/S05
- Validation: validated
- Notes: Includes `intake_report_companions` and current moderation/publication joins.

### R031 — Reviewer moderation state changes persist to live Supabase
- Class: core-capability
- Status: validated
- Description: Reviewer status changes are written to the live Supabase moderation record path and remain visible after reload.
- Why it matters: The reviewer loop is only half real if reads work but moderation persistence does not.
- Source: user
- Primary owning slice: M002/S03
- Supporting slices: M002/S05
- Validation: validated
- Notes: Covers `reviewer_moderation_records` persistence.

### R032 — Reviewer publication candidate writes persist to live Supabase
- Class: core-capability
- Status: validated
- Description: Reviewer publication-candidate edits are written to live Supabase and feed the public publication surface.
- Why it matters: Public actor records are not trustworthy unless the reviewer publication seam is real.
- Source: user
- Primary owning slice: M002/S03
- Supporting slices: M002/S04, M002/S05
- Validation: validated
- Notes: Covers `publication_candidates` persistence.

### R033 — Public actor list reads from live Supabase publication data
- Class: differentiator
- Status: validated
- Description: The public event list is populated from the live Supabase publication path.
- Why it matters: Discovery pages should not present demo data as real publication state.
- Source: user
- Primary owning slice: M002/S04
- Supporting slices: M002/S05
- Validation: validated
- Notes: User-facing route/copy now frames this surface as `/eventos` rather than `/actores`; the underlying publication-candidate-backed data seam remains the same.

### R034 — Public actor detail reads from live Supabase publication data
- Class: differentiator
- Status: validated
- Description: Public event detail pages load from live Supabase publication data.
- Why it matters: Detail pages are a core public proof surface for publication correctness.
- Source: user
- Primary owning slice: M002/S04
- Supporting slices: M002/S05
- Validation: validated
- Notes: Applies to `/eventos/:slug`; current UI language treats the public surface as event-oriented even though the internal data model still uses actor-centered identifiers.

### R036 — Relevant surfaces expose truthful source or status indicators for live Supabase paths
- Class: operability
- Status: validated
- Description: Intake, reviewer, and public record services retain truthful live-path source and failure state, while product surfaces expose only the amount of status detail intentionally chosen for the UX.
- Why it matters: Operators need truthful state, but the main user experience should not be dominated by observability UI.
- Source: user
- Primary owning slice: M002/S04
- Supporting slices: M002/S01, M002/S02, M002/S03
- Validation: validated
- Notes: The current product direction keeps telemetry in services and failure handling but removes dedicated observability panels from primary screens.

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
- Notes: Planned for later pattern-analysis milestone work.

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
- Notes: Spanish-first remains the product baseline.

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
- Why it matters: This prevented M002 from expanding into a different milestone under the same label.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Explicitly deferred during M002.

### R040 — Backend or platform rewrite beyond the current Angular and Supabase app shape
- Class: constraint
- Status: deferred
- Description: Replatforming work is deferred; the product should preserve the current app structure unless a later milestone explicitly changes it.
- Why it matters: Rewrites would blur whether the actual problem was product capability, live-path correctness, or architecture churn.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Explicitly deferred.

### R041 — Schema expansion beyond what is needed to make current live reads and writes truthful
- Class: constraint
- Status: deferred
- Description: Schema changes should stay limited to what is required for the existing live loop to work truthfully.
- Why it matters: Unbounded schema expansion would turn integration work into a data-model redesign.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Explicitly deferred.

### R050 — Richer motion design beyond core interaction polish
- Class: quality-attribute
- Status: deferred
- Description: Expanded motion choreography and richer transitions beyond core usability-oriented polish can wait for a later milestone.
- Why it matters: M003 should prioritize clarity, hierarchy, and coherence over decorative motion.
- Source: inferred
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: M003 keeps motion purposeful and restrained.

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
- Notes: Explicitly banned.

### R043 — Calling the live-Supabase milestone complete based only on isolated query checks without assembled live proof
- Class: anti-feature
- Status: out-of-scope
- Description: The live-path milestone cannot be declared done based only on piecemeal query validation without one assembled live intake → moderation → publication proof.
- Why it matters: False confidence elimination requires assembled proof.
- Source: inferred
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Applies to M002 closeout logic.

### R051 — Futuristic, neon, glass-heavy, or sci-fi visual styling
- Class: anti-feature
- Status: out-of-scope
- Description: The redesign must not push the app toward a futuristic, neon, glass-heavy, or overtly high-tech visual identity.
- Why it matters: This preserves the sober, trustworthy tone the user explicitly wants.
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Applies across public, intake, auth, and reviewer surfaces.

## Traceability

| ID | Class | Status | Primary owner | Supporting | Proof |
|---|---|---|---|---|---|
| R006 | operability | validated | M001/S03 | none | validated |
| R007 | core-capability | validated | M001/S03 | M001/S05 | validated |
| R014 | failure-visibility | validated | M001/S03 | M001/S04, M001/S05 | validated |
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
| R029 | core-capability | validated | M002/S02 | M002/S05 | validated |
| R030 | core-capability | validated | M002/S02 | M002/S03, M002/S05 | validated |
| R031 | core-capability | validated | M002/S03 | M002/S05 | validated |
| R032 | core-capability | validated | M002/S03 | M002/S04, M002/S05 | validated |
| R033 | differentiator | validated | M002/S04 | M002/S05 | validated |
| R034 | differentiator | validated | M002/S04 | M002/S05 | validated |
| R035 | constraint | active | M002/S01 | M002/S02, M002/S03, M002/S04, M002/S05 | mapped |
| R036 | operability | validated | M002/S04 | M002/S01, M002/S02, M002/S03 | validated |
| R037 | failure-visibility | active | M002/S01 | M002/S02, M002/S03, M002/S04, M002/S05 | mapped |
| R038 | launchability | active | M002/S05 | M002/S01, M002/S02, M002/S03, M002/S04, M002/S06 | mapped |
| R039 | quality-attribute | deferred | none | none | unmapped |
| R040 | constraint | deferred | none | none | unmapped |
| R041 | constraint | deferred | none | none | unmapped |
| R042 | anti-feature | out-of-scope | none | none | n/a |
| R043 | anti-feature | out-of-scope | none | none | n/a |
| R044 | core-capability | active | M003/S01 | M003/S02, M003/S03, M003/S04, M003/S05 | mapped |
| R045 | quality-attribute | active | M003/S01 | M003/S05 | mapped |
| R046 | differentiator | active | M003/S02 | M003/S05 | mapped |
| R047 | primary-user-loop | active | M003/S03 | M003/S05 | mapped |
| R048 | operability | active | M003/S04 | M003/S05 | mapped |
| R049 | launchability | active | M003/S05 | M003/S01, M003/S02, M003/S03, M003/S04 | mapped |
| R050 | quality-attribute | deferred | none | none | unmapped |
| R051 | anti-feature | out-of-scope | none | none | n/a |

## Coverage Summary

- Active requirements: 11
- Mapped to slices: 11
- Validated: 10
- Unmapped active requirements: 0
