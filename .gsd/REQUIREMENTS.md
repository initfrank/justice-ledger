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

### R001 — Anonymous report intake without public account creation
- Class: primary-user-loop
- Status: active
- Description: A person can submit a report about harmful conduct without creating a normal public account.
- Why it matters: The product fails its core safety and accessibility goal if reporting depends on ordinary account creation.
- Source: user
- Primary owning slice: M001/S01
- Supporting slices: none
- Validation: mapped
- Notes: Reporter anonymity here means no normal public account is required.

### R002 — Reporter can submit structured incident details and narrative
- Class: core-capability
- Status: active
- Description: A report captures structured incident fields plus a freeform narrative describing what happened.
- Why it matters: Review, later pattern analysis, and bounded public summaries all depend on structured intake rather than unshaped text alone.
- Source: user
- Primary owning slice: M001/S01
- Supporting slices: M001/S03
- Validation: mapped
- Notes: Intake should remain calm, serious, and Spanish-first.

### R003 — Reporter can attach evidence to a report
- Class: core-capability
- Status: active
- Description: A report can include supporting evidence such as files or other submitted materials.
- Why it matters: Evidence strengthens review quality and supports later accountability workflows.
- Source: user
- Primary owning slice: M001/S02
- Supporting slices: M001/S03
- Validation: mapped
- Notes: Evidence handling in M001 proves the intake path; deeper integrity hardening is later.

### R004 — Reporter receives a private case token for later follow-up
- Class: continuity
- Status: active
- Description: After submitting a report, the reporter receives a private token they can use to return later.
- Why it matters: Reporters may need to add context or evidence without tying themselves to a normal account.
- Source: user
- Primary owning slice: M001/S01
- Supporting slices: M001/S02
- Validation: mapped
- Notes: M001 uses token-only recovery.

### R005 — Reporter may optionally provide a confidential communication line to aid corroboration
- Class: core-capability
- Status: active
- Description: A reporter may optionally provide contact information such as email or phone to help moderators corroborate the claim.
- Why it matters: Optional contact can speed review without turning contact collection into a hard requirement.
- Source: user
- Primary owning slice: M001/S02
- Supporting slices: M001/S03
- Validation: mapped
- Notes: Contact is optional and should not leak into the public record path.

### R008 — Public actor records show bounded identifying context and accusation summaries
- Class: differentiator
- Status: active
- Description: A public visitor can see an approved actor record showing the actor's name, municipality or city context, and what they are accused of.
- Why it matters: The user wants public accountability records, not an internal-only archive.
- Source: user
- Primary owning slice: M001/S04
- Supporting slices: M001/S05
- Validation: mapped
- Notes: Public detail is bounded rather than a raw dump of submission content.

### R009 — Public actor records display explicit verification or status labels
- Class: failure-visibility
- Status: active
- Description: Every public actor record clearly shows the current status of the case or allegations.
- Why it matters: The product must separate allegation, review, corroboration, and stronger forms of confirmation.
- Source: user
- Primary owning slice: M001/S04
- Supporting slices: M001/S03, M001/S05
- Validation: mapped
- Notes: Labels must be visually prominent.

### R010 — Repeat accusations against the same actor can be accumulated into a structured public rollup
- Class: core-capability
- Status: active
- Description: If the same actor is accused more than once, the public record can show a structured list or rollup of accusations along with status tags.
- Why it matters: The product value includes surfacing repeated patterns rather than isolated single entries.
- Source: user
- Primary owning slice: M001/S04
- Supporting slices: M001/S03, M001/S05
- Validation: mapped
- Notes: Advanced clustering can come later; M001 needs the visible rollup behavior.

### R011 — Public records hard-ban exact addresses, phone numbers, family details, reporter clues, and witness identity
- Class: compliance/security
- Status: active
- Description: Certain sensitive details must never appear in the public-facing record.
- Why it matters: The public product must not become a doxxing or retaliation tool.
- Source: user
- Primary owning slice: M001/S04
- Supporting slices: M001/S02, M001/S03
- Validation: mapped
- Notes: These redaction boundaries are non-negotiable in M001.

### R012 — Contact information, when provided, is compartmentalized from routine public or admin exposure
- Class: compliance/security
- Status: active
- Description: Optional contact information is treated as sensitive and kept separate from normal public display and broad operator exposure.
- Why it matters: Optional contact should accelerate corroboration without broadening exposure risk.
- Source: inferred
- Primary owning slice: M001/S02
- Supporting slices: M001/S03
- Validation: mapped
- Notes: The exact internal visibility model may evolve in later milestones.

### R013 — Spanish-first public and reporter-facing experience
- Class: quality-attribute
- Status: active
- Description: The primary public and reporter-facing experience is designed in Spanish first.
- Why it matters: The project is focused on Cuba and should meet users in their primary language.
- Source: user
- Primary owning slice: M001/S01
- Supporting slices: M001/S04
- Validation: mapped
- Notes: English support is later.

### R015 — The system preserves a durable record suitable for later accountability workflows
- Class: launchability
- Status: active
- Description: The system stores moderated records in a way that can support future accountability, journalism, NGO, or legal workflows.
- Why it matters: The long-term value is durable record-keeping, not ephemeral intake.
- Source: user
- Primary owning slice: M001/S05
- Supporting slices: M001/S02, M001/S03, M001/S04
- Validation: bounded evidence only — S06 task summaries report `cd front-end && pnpm run test:end-to-end-publication-proof`, and T03 re-ran `cd front-end && pnpm run test:reviewer-moderation` plus `cd front-end && pnpm run build`, but did not freshly re-run the durable-record chain end-to-end.
- Notes: Keep active until the assembled intake → moderation → bounded publication record flow is rerun and cited directly in current closeout evidence.

### R016 — The first milestone proves end-to-end flow from anonymous intake to approved public actor record
- Class: launchability
- Status: active
- Description: M001 must prove the complete flow from report submission through moderation to public display of a bounded actor record.
- Why it matters: The milestone should verify the assembled product shape, not just isolated pieces.
- Source: inferred
- Primary owning slice: M001/S05
- Supporting slices: M001/S01, M001/S02, M001/S03, M001/S04
- Validation: not yet revalidated in current closeout — T03 confirmed the repaired reviewer workflow gate and anonymous restricted-route behavior, but did not freshly rerun the full anonymous-intake-to-public-record path.
- Notes: Do not treat M001 as fully sealed on this requirement until a current integrated rerun is captured and cited.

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

## Traceability

| ID | Class | Status | Primary owner | Supporting | Proof |
|---|---|---|---|---|---|
| R001 | primary-user-loop | active | M001/S01 | none | mapped |
| R002 | core-capability | active | M001/S01 | M001/S03 | mapped |
| R003 | core-capability | active | M001/S02 | M001/S03 | mapped |
| R004 | continuity | active | M001/S01 | M001/S02 | mapped |
| R005 | core-capability | active | M001/S02 | M001/S03 | mapped |
| R006 | operability | validated | M001/S03 | none | rerun evidence |
| R007 | core-capability | validated | M001/S03 | M001/S05 | rerun evidence |
| R008 | differentiator | active | M001/S04 | M001/S05 | mapped |
| R009 | failure-visibility | active | M001/S04 | M001/S03, M001/S05 | mapped |
| R010 | core-capability | active | M001/S04 | M001/S03, M001/S05 | mapped |
| R011 | compliance/security | active | M001/S04 | M001/S02, M001/S03 | mapped |
| R012 | compliance/security | active | M001/S02 | M001/S03 | mapped |
| R013 | quality-attribute | active | M001/S01 | M001/S04 | mapped |
| R014 | failure-visibility | validated | M001/S03 | M001/S04, M001/S05 | rerun evidence |
| R015 | launchability | active | M001/S05 | M001/S02, M001/S03, M001/S04 | bounded evidence only |
| R016 | launchability | active | M001/S05 | M001/S01, M001/S02, M001/S03, M001/S04 | not yet revalidated in current closeout |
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

## Coverage Summary

- Active requirements: 13
- Mapped to slices: 16
- Validated: 3
- Unmapped active requirements: 0
