# M001: Safe intake and controlled review baseline

**Gathered:** 2026-03-17
**Status:** Ready for planning

## Project Description

Witness Ledger is a privacy-first reporting and documentation platform focused on Cuba. People should be able to report abuse, coercion, intimidation, and related harmful conduct without creating normal public accounts. Trusted reviewers then assess those reports and decide whether a bounded public actor record should exist. In M001, the public-facing record is intentionally constrained: it can show the bad actor's name, municipality or city context, what they are accused of, and a very clear case status label. If the same person is accused more than once, the public record can show a structured list or rollup of those accusations along with status tags.

The product should feel calm and serious rather than sensational. It is Spanish-first for the public and reporter-facing flows. Supabase-backed login remains relevant, but mostly for restricted admin and reviewer access to inspect reports, approve publication, and manage cases. The anonymous reporter flow must remain separate from ordinary user auth.

## Why This Milestone

This milestone proves the real product shape instead of leaving the project as a generic Angular auth template. Right now the repository has a front-end scaffold with authenticated dashboard patterns, but not the anonymous reporting workflow, not the case-token model, not the bounded public actor records, and not the moderation path that turns submitted reports into reviewed public records. M001 exists to establish that end-to-end loop now, because later trust and safety hardening, pattern analysis, and partner workflows depend on having the baseline flow working first.

## User-Visible Outcome

### When this milestone is complete, the user can:

- Submit a report in Spanish without creating a public account and receive a private case token.
- Visit a public actor record and see the person's name, municipality or city, accusation summaries or rollups, and a clear status label once a moderator has approved publication.

### Entry point / environment

- Entry point: Web app with anonymous public intake, public actor pages, and a restricted reviewer/admin dashboard.
- Environment: Browser / local dev in the first instance.
- Live dependencies involved: Supabase auth and Postgres-backed data, plus evidence storage path if implemented in the same baseline.

## Completion Class

- Contract complete means: the anonymous intake, reviewer moderation, and bounded public actor record flows all exist with real wiring and mechanically checkable artifacts.
- Integration complete means: a submitted report can move through moderation into a public actor record backed by live application state.
- Operational complete means: the app supports the distinct public and restricted entry paths without forcing ordinary reporter auth.

## Final Integrated Acceptance

To call this milestone complete, we must prove:

- A person can submit a report without a normal account, receive a private case token, and have that report appear in the reviewer workflow.
- An authenticated reviewer can assess the report, manage its status, and publish a bounded actor record.
- A public visitor can view the resulting actor record showing name, municipality or city, accusation summaries or rollups, and explicit status labels without exposing banned public details.

## Risks and Unknowns

- Existing auth-first scaffold may leak assumptions into the anonymous reporter flow — the baseline must explicitly separate those paths.
- Optional confidential contact data creates a sensitive storage and exposure boundary — it must not become routine public or broad admin data.
- Public records need to be useful without turning into raw accusation dumps — bounded public fields and explicit labeling need to be designed in from the start.
- The initial moderation model uses single moderator review for publication — this is product-defining and may need later tightening.

## Existing Codebase / Prior Art

- `front-end/src/app/app.routes.ts` — Existing route split between landing page, auth shell, and dashboard that can be repurposed.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — Existing Supabase-backed auth service relevant for reviewer/admin login.
- `front-end/src/app/features/dashboard/` — Existing restricted dashboard scaffold that can evolve into the review back office.
- `front-end/README.md` — Documents the project as an Angular Supabase template, which highlights the gap between current scaffold and intended product.

> See `.gsd/DECISIONS.md` for all architectural and pattern decisions — it is an append-only register; read it during planning, append to it during execution.

## Relevant Requirements

- R001 — Establish anonymous intake without public account creation.
- R004 — Establish private case token continuity for anonymous reporters.
- R006 — Reuse restricted auth for reviewer/admin access.
- R008 — Deliver bounded public actor records.
- R009 — Make verification and status labels explicit on public records.
- R016 — Prove the full intake-to-publication flow end to end.

## Scope

### In Scope

- Spanish-first anonymous intake flow.
- Private case token generation and return path.
- Optional confidential contact field for corroboration.
- Restricted reviewer/admin moderation workflow.
- Public actor pages showing name, municipality or city, accusation summaries or rollups, and clear status labels.
- Redaction boundaries that prevent banned public details from appearing.

### Out of Scope / Non-Goals

- Public comments, social participation features, or visible reporter identity.
- English-first or fully bilingual baseline flows.
- Advanced clustering, partner portals, or sophisticated export packages.
- Public exposure of exact addresses, family details, phone numbers, reporter clues, or witness identity.

## Technical Constraints

- Existing Angular standalone app structure should be reused where sensible rather than discarded.
- Supabase remains part of the intended platform for restricted auth and Postgres-backed data.
- Anonymous intake must not depend on normal public account creation.
- Public-facing records must be bounded by redaction rules, not reviewer memory alone.

## Integration Points

- Supabase Auth — restricted reviewer/admin login path.
- Postgres-backed storage — report, actor, and moderation record persistence.
- Evidence storage path — supporting uploaded materials for reports.

## Open Questions

- Whether case export belongs in this milestone or the next one — current read is later unless needed for the end-to-end proof.
- How much public search or filtering beyond actor name and municipality belongs in the first public release.
- Whether the single-moderator publication bar should remain a hard product rule after the baseline is proven.
