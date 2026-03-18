# Project

## What This Is

Witness Ledger is a privacy-first reporting and documentation platform focused on Cuba. It allows people to submit reports about abuse, coercion, intimidation, and related harmful conduct without creating normal public accounts, while giving trusted reviewers a restricted back office to assess reports and manage whether bounded public records should exist for named actors. The public-facing surface is intentionally constrained: approved actor records can show a name, municipality or city context, accusation summaries or rollups, and explicit status labels without exposing doxxing-risk details.

## Core Value

Safe, structured preservation of abuse reports that can become bounded public accountability records without exposing reporters or collapsing allegation into proof.

## Current State

M001 established the baseline Witness Ledger product loop in the real Angular app: Spanish-first anonymous intake with private `JL-...` token issuance, separated confidential contact/evidence companion data, a restricted reviewer moderation workflow under `/dashboard`, and bounded public actor records under `/actores` derived from publication candidates. M002 is now complete. S01 made intake live-write truth visible and disabled silent demo/local fallback on the main submission path. S02 did the same for reviewer reads: dashboard queue and case detail read through the Supabase-backed reviewer seam and expose source/failure telemetry on both success and failure branches. S03 completed the reviewer persistence half of the live moderation loop: moderation status and publication-candidate saves write through Supabase-only reviewer paths, case detail renders truthful blocked/partial/success write telemetry with no-fallback messaging, and persisted reviewer state is re-confirmed after reload through the same live-read seam. S04 completed the public live-read half of the milestone: `/actores` and `/actores/:slug` read bounded publication data through the live Supabase `publication_candidates` seam, expose direct public observability for source/status/blocking, and visibly refuse silent demo/local fallback on the public product loop. S05 then added the canonical `verify:end-to-end-live-supabase` proof surface, expanded assembled success/blocked contract coverage, and introduced an artifact-producing live walkthrough harness that either drives the real `/intake` → reviewer → `/actores` loop or fails with explicit blocked prerequisite diagnostics instead of false confidence.

## Architecture / Key Patterns

Current code uses Angular standalone components and routes, a Supabase-backed auth service, guard-protected dashboard routes, and service-layer data access seams for intake, reviewer moderation, and public actor records. Supabase/Postgres remains the intended operational data platform. The product shape still separates anonymous intake from authenticated reviewer/admin access and keeps public records bounded to publication-candidate-derived data. M002 will preserve that shape while making the live database path explicit, truthful, and rerunnable.

## Capability Contract

See `.gsd/REQUIREMENTS.md` for the explicit capability contract, requirement status, and coverage mapping.

## Milestone Sequence

- [x] M001: Safe intake and controlled review baseline — Anonymous intake, restricted reviewer moderation, and bounded public actor records are assembled in the real app, with milestone closeout noting that the freshest reviewer/build proof is current while the strongest end-to-end seal still partly depends on prior slice reruns.
- [ ] M002: Live Supabase truthfulness and verification — The existing intake, reviewer, and public record loop is made truly live-backed, with explicit source/failure visibility and no silent production-path demo fallback.
- [ ] M003: Pattern analysis and structured linking — Duplicate detection, clustering, and reviewer-side pattern analysis surface repeat abuse more effectively.
- [ ] M004: External collaboration and controlled publishing — Partner workflows, structured exports, and broader controlled visibility are added.
- [ ] M005: Resilience, governance, and launch hardening — Hosting, governance, recovery, and production-readiness are hardened for hostile conditions.
