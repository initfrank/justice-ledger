# M001: Safe intake and controlled review baseline

**Vision:** Witness Ledger proves the core product loop: a person can submit a report without creating a public account, trusted reviewers can assess and manage that report in a restricted back office, and bounded public actor records can be published showing a name, municipality or city context, accusation summaries or rollups, and explicit status labels.

## Success Criteria

- A reporter can submit a Spanish-first report without a normal account and receives a private case token.
- An authenticated reviewer can review a submitted report, change case state, and approve publication.
- A public visitor can view a bounded actor record showing name, municipality or city, accusation summaries or rollups, and explicit status labels.
- Public records do not expose exact addresses, phone numbers, family details, reporter clues, or witness identity.
- The full path from intake to approved public actor record is exercised against the real app flow.

## Key Risks / Unknowns

- Existing auth-oriented scaffold may make it too easy to entangle anonymous intake with ordinary authenticated user patterns — this would break the product's primary user loop.
- Optional confidential contact details create a sensitive boundary that needs explicit compartmentalization rather than incidental hiding.
- Public accountability records need to be useful without becoming raw accusation dumps or leaking banned details.
- Single-moderator publication is a strong product assumption that shapes the moderation workflow and public labeling model.

## Proof Strategy

- Anonymous intake path leaking auth assumptions → retire in S01 by proving a no-account submission flow and private case token path work independently of dashboard auth.
- Sensitive evidence and contact handling boundary → retire in S02 by proving optional confidential data is captured and stored on a separate path from the public record surface.
- Moderation and state distinction ambiguity → retire in S03 by proving reviewer workflows can move reports through explicit statuses and prepare bounded publication records.
- Public record overexposure risk → retire in S04 by proving actor pages only expose approved bounded fields and visible status tags.
- Assembled system uncertainty → retire in S05 by proving the full live flow from anonymous intake through reviewer approval to public display.
- Placeholder-credential reviewer proof gap → retire in S06 by proving the restricted moderation workflow with a real authenticated reviewer session instead of a browser-only continuation shim.
- Reviewer closeout durability and requirement reconciliation gap → retire in S07 by repairing the routed reviewer workflow proof and reconciling milestone evidence/status metadata for final seal.

## Verification Classes

- Contract verification: artifact checks, route and wiring checks, and task-level tests where sensible.
- Integration verification: live app flow across anonymous intake, restricted moderation, and public actor display.
- Operational verification: distinct public and restricted entry paths work without forcing normal reporter auth.
- UAT / human verification: visual review of labeling clarity, redaction boundaries, and public record seriousness.

## Milestone Definition of Done

This milestone is complete only when all are true:

- All slice deliverables are complete.
- Shared components and data flows are actually wired together.
- The real public intake path, reviewer path, and public actor path all exist and are exercised.
- Success criteria are re-checked against live behavior, not just artifacts.
- Final integrated acceptance scenarios pass.

## Requirement Coverage

- Covers: R001, R002, R003, R004, R005, R006, R007, R008, R009, R010, R011, R012, R013, R014, R015, R016
- Partially covers: none
- Leaves for later: R017, R018, R019, R020, R021, R022, R023
- Orphan risks: none

## Slices

- [x] **S01: Anonymous intake foundation** `risk:high` `depends:[]`
  > After this: A reporter can submit a Spanish-first report without creating an account and receives a private case token.
- [x] **S02: Sensitive submission data and evidence handling** `risk:high` `depends:[S01]`
  > After this: A report can include evidence and optional confidential contact details, and those fields are treated separately from the public record path.
- [x] **S03: Reviewer moderation workflow** `risk:high` `depends:[S01,S02]`
  > After this: An authenticated reviewer can inspect incoming reports, manage status, and approve a bounded public record for an actor.
- [x] **S04: Public actor records and accusation rollups** `risk:medium` `depends:[S03]`
  > After this: A public visitor can see a named actor record with municipality or city, accusation summaries or rollups, and explicit status labels with banned details excluded.
- [x] **S05: End-to-end publication proof** `risk:medium` `depends:[S04]`
  > After this: The assembled flow works from anonymous intake through moderation to a bounded public actor record backed by live application state.
- [x] **S06: Authenticated reviewer proof hardening** `risk:high` `depends:[S03,S05]`
  > After this: A real authenticated reviewer session can access the restricted moderation workflow in the live app, review a submitted report, change status, and approve publication without relying on the browser-only demo shim.
- [x] **S07: Reviewer workflow regression repair and closeout reconciliation** `risk:medium` `depends:[S06]`
  > After this: The routed reviewer workflow proof is green again, requirement statuses are reconciled with delivered evidence, and the milestone closeout reflects the repaired reviewer proof plus the remaining limits that were not freshly re-run.

## Boundary Map

### S01 → S02

Produces:

- Anonymous submission contract: structured report fields for incident details, narrative, and token issuance.
- Public submission route and UI that do not require normal account auth.
- Case token record shape linking a submission to later follow-up.

Consumes:

- nothing (first slice)

### S02 → S03

Produces:

- Evidence attachment record shape linked to a report.
- Optional confidential contact record path that is not part of the public actor surface.
- Submission detail model that distinguishes publishable fields from sensitive review-only fields.

Consumes from S01:

- Anonymous report submission contract.
- Case token linkage.

### S03 → S04

Produces:

- Reviewer status model covering allegation, review, corroboration-related states, publication readiness, and removal when needed.
- Moderation actions that can approve a bounded public actor record from reviewed submissions.
- Actor aggregation model linking one or more reviewed accusations to a single public actor record.

Consumes from S01:

- Anonymous submission records and case tokens.

Consumes from S02:

- Evidence and confidential contact paths for reviewer use.

### S04 → S05

Produces:

- Public actor page contract containing actor name, municipality or city, accusation summaries or rollups, and explicit status labels.
- Redaction rules that exclude banned public fields.
- Public route and display model for approved actor records.

Consumes from S03:

- Approved moderation state and actor aggregation model.

### S01/S02/S03/S04 → S05

Produces:

- End-to-end assembled flow proving anonymous intake, moderation, and bounded publication work together.

Consumes from S01:

- Anonymous intake and case token behavior.

Consumes from S02:

- Sensitive evidence and confidential contact handling.

Consumes from S03:

- Reviewer moderation actions and publication decisions.

Consumes from S04:

- Public actor record display contract.

