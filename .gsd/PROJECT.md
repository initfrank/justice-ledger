# Project

## What This Is

Witness Ledger is a privacy-first reporting and documentation platform focused on Cuba. It allows people to submit reports about abuse, coercion, intimidation, and related harmful conduct without creating normal public accounts, while giving trusted reviewers a restricted back office to assess reports and manage whether bounded public records should exist for named actors. The public-facing surface is intentionally constrained: approved actor records can show a name, municipality or city context, accusation summaries or rollups, and explicit status labels without exposing doxxing-risk details.

## Core Value

Safe, structured preservation of abuse reports that can become bounded public accountability records without exposing reporters or collapsing allegation into proof.

## Current State

M001 established the baseline Witness Ledger product loop in the real Angular app: Spanish-first anonymous intake with private `JL-...` token issuance, separated confidential contact/evidence companion data, a restricted reviewer moderation workflow under `/dashboard`, and bounded public actor records under `/actores` derived from publication candidates. M002 has now been closed out with a mixed result: the milestone successfully made the main intake, reviewer, and public record paths truthful about live Supabase usage, removed silent demo/local fallback from the production loop, added direct source/failure observability across those surfaces, and introduced the canonical `verify:end-to-end-live-supabase` artifact-producing proof harness. But the milestone did not fully achieve its live acceptance bar. The latest canonical live walkthrough artifact set at `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-45-06-167Z/` proves a remaining reviewer sign-in runtime defect on `/auth/sign-in`: browser-typed email input does not persist, keystrokes spill into the password field, no auth request is emitted, and the harness cannot leave sign-in to complete the real intake → moderation → publication → public verification loop.

## Architecture / Key Patterns

Current code uses Angular standalone components and routes, a Supabase-backed auth service, guard-protected dashboard routes, and service-layer data access seams for intake, reviewer moderation, and public actor records. Supabase/Postgres remains the intended operational data platform. The product shape still separates anonymous intake from authenticated reviewer/admin access and keeps public records bounded to publication-candidate-derived data. M002 preserved that app shape while making the live database path explicit, truthful, and rerunnable.

## Capability Contract

See `.gsd/REQUIREMENTS.md` for the explicit capability contract, requirement status, and coverage mapping.

## Milestone Sequence

- [x] M001: Safe intake and controlled review baseline — Anonymous intake, restricted reviewer moderation, and bounded public actor records are assembled in the real app, with milestone closeout noting that the freshest reviewer/build proof is current while the strongest end-to-end seal still partly depends on prior slice reruns.
- [x] M002: Live Supabase truthfulness and verification — Intake, reviewer, and public record surfaces now use truthful live-first Supabase seams with explicit source/failure observability and no silent production-path demo fallback, but the required successful live end-to-end walkthrough remains blocked by the `/auth/sign-in` reviewer bootstrap defect documented in the canonical artifact set.
- [ ] M003: Pattern analysis and structured linking — Duplicate detection, clustering, and reviewer-side pattern analysis surface repeat abuse more effectively.
- [ ] M004: External collaboration and controlled publishing — Partner workflows, structured exports, and broader controlled visibility are added.
- [ ] M005: Resilience, governance, and launch hardening — Hosting, governance, recovery, and production-readiness are hardened for hostile conditions.
