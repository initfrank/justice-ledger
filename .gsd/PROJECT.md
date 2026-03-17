# Project

## What This Is

Witness Ledger is a privacy-first reporting and documentation platform focused on Cuba. It allows people to submit reports about abuse, coercion, intimidation, and related harmful conduct without creating normal public accounts, while giving trusted reviewers a restricted back office to assess reports and manage whether bounded public records should exist for named actors. The public-facing surface is intentionally constrained: approved actor records can show a name, municipality or city context, accusation summaries or rollups, and explicit status labels without exposing doxxing-risk details.

## Core Value

Safe, structured preservation of abuse reports that can become bounded public accountability records without exposing reporters or collapsing allegation into proof.

## Current State

M001 has established the baseline Witness Ledger product loop in the real Angular app. The repository now contains a Spanish-first anonymous intake route with private `JL-...` token issuance, separated confidential contact/evidence companion records, a restricted reviewer moderation workflow under `/dashboard`, and bounded public actor records under `/actores` derived only from publication candidates. Current closeout evidence freshly re-verifies the reviewer routed regression gate, anonymous reviewer-route protection, and production build, while the strongest end-to-end milestone proof still partly relies on earlier slice evidence rather than a fresh closeout rerun.

## Architecture / Key Patterns

Current code uses Angular standalone components and routes, with a Supabase-backed auth service and guard-protected dashboard routes. The planned product shape separates anonymous intake from authenticated reviewer/admin access. Supabase/Postgres is the intended data platform for restricted operational access. Public-facing actor records should be derived from moderated, bounded data rather than exposing raw report detail. Spanish-first public and reporter-facing surfaces are part of the baseline direction.

## Capability Contract

See `.gsd/REQUIREMENTS.md` for the explicit capability contract, requirement status, and coverage mapping.

## Milestone Sequence

- [x] M001: Safe intake and controlled review baseline — Anonymous intake, restricted reviewer moderation, and bounded public actor records are assembled in the real app, with milestone closeout noting that the freshest reviewer/build proof is current while the strongest end-to-end seal still partly depends on prior slice reruns.
- [ ] M002: Trust, safety, and evidence hardening — Stronger redaction, evidence integrity, auditability, and operational safeguards are made real.
- [ ] M003: Pattern analysis and structured linking — Duplicate detection, clustering, and reviewer-side pattern analysis surface repeat abuse more effectively.
- [ ] M004: External collaboration and controlled publishing — Partner workflows, structured exports, and broader controlled visibility are added.
- [ ] M005: Resilience, governance, and launch hardening — Hosting, governance, recovery, and production-readiness are hardened for hostile conditions.
