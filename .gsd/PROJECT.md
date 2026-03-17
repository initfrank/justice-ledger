# Project

## What This Is

Witness Ledger is a privacy-first reporting and documentation platform focused on Cuba. It allows people to submit reports about abuse, coercion, intimidation, and related harmful conduct without creating normal public accounts, while giving trusted reviewers a restricted back office to assess reports and manage whether bounded public records should exist for named actors. The public-facing surface is intentionally constrained: approved actor records can show a name, municipality or city context, accusation summaries or rollups, and explicit status labels without exposing doxxing-risk details.

## Core Value

Safe, structured preservation of abuse reports that can become bounded public accountability records without exposing reporters or collapsing allegation into proof.

## Current State

The repository already contains an Angular front-end scaffold with standalone routing, a landing page, dashboard pages, and Supabase-backed authentication intended for authenticated users. That existing auth path is useful for reviewer and admin access, but the anonymous reporter flow, case-token workflow, evidence handling path, moderation workflow, public actor records, and safety-specific publication boundaries have not been built yet.

## Architecture / Key Patterns

Current code uses Angular standalone components and routes, with a Supabase-backed auth service and guard-protected dashboard routes. The planned product shape separates anonymous intake from authenticated reviewer/admin access. Supabase/Postgres is the intended data platform for restricted operational access. Public-facing actor records should be derived from moderated, bounded data rather than exposing raw report detail. Spanish-first public and reporter-facing surfaces are part of the baseline direction.

## Capability Contract

See `.gsd/REQUIREMENTS.md` for the explicit capability contract, requirement status, and coverage mapping.

## Milestone Sequence

- [ ] M001: Safe intake and controlled review baseline — Anonymous reporting, reviewer moderation, and bounded public actor records work end-to-end.
- [ ] M002: Trust, safety, and evidence hardening — Stronger redaction, evidence integrity, auditability, and operational safeguards are made real.
- [ ] M003: Pattern analysis and structured linking — Duplicate detection, clustering, and reviewer-side pattern analysis surface repeat abuse more effectively.
- [ ] M004: External collaboration and controlled publishing — Partner workflows, structured exports, and broader controlled visibility are added.
- [ ] M005: Resilience, governance, and launch hardening — Hosting, governance, recovery, and production-readiness are hardened for hostile conditions.
