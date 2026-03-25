# Project

## What This Is

Witness Ledger is a privacy-first reporting and documentation platform focused on Cuba. It allows people to submit reports about abuse, coercion, intimidation, and related harmful conduct without creating normal public accounts, while giving trusted reviewers a restricted back office to assess reports and manage whether bounded public event records should exist for publicly visible publication. The public-facing surface is intentionally constrained: approved records can show an event headline, municipality or city context, bounded summary text, and explicit status distinctions without exposing doxxing-risk details or confidential reporting data.

## Core Value

Safe, structured preservation of abuse reports that can become bounded public accountability records without exposing reporters or collapsing allegation into proof.

## Current State

M001 established the baseline Witness Ledger product loop in the real Angular app: Spanish-first anonymous intake with private `JL-...` token issuance, separated confidential contact/evidence companion data, a restricted reviewer moderation workflow under `/dashboard`, and a bounded public publication surface now presented as `/eventos`. M002 then focused the product on truthful live Supabase behavior: the main intake, reviewer, and public record paths now expose real live-path success/failure behavior without silent production fallback, the landing page at `/` acts as an editorial front page, the public route is `/eventos`, and the app uses a unified dark visual direction. The next planned milestone, M003, is a whole-app UI/UX revamp that keeps the existing product loop intact while redesigning the public, intake, auth, and reviewer surfaces to feel simpler, more modern, more sober, and more structurally coherent without drifting into a futuristic look.

## Architecture / Key Patterns

Current code uses Angular standalone components and routes, a Supabase-backed auth service, guard-protected dashboard routes, and service-layer data access seams for intake, reviewer moderation, and public event records. Styling currently mixes global CSS variables, route-level CSS, Tailwind utility classes, and DaisyUI components. Public, intake, auth, and dashboard surfaces already exist as separate route families, which makes M003 a redesign-and-normalization milestone rather than a greenfield UI build. For UI/UX design work, the project now defaults to the `ui-ux-pro-max` skill.

## Capability Contract

See `.gsd/REQUIREMENTS.md` for the explicit capability contract, requirement status, and coverage mapping.

## Milestone Sequence

- [x] M001: Safe intake and controlled review baseline — Anonymous intake, restricted reviewer moderation, and bounded public actor records are assembled in the real app, with milestone closeout noting that the freshest reviewer/build proof is current while the strongest end-to-end seal still partly depends on prior slice reruns.
- [x] M002: Live Supabase truthfulness and verification — Intake, reviewer, and public record surfaces now use truthful live-first Supabase seams with explicit source/failure observability and no silent production-path demo fallback, but the required successful live end-to-end walkthrough remains blocked by the `/auth/sign-in` reviewer bootstrap defect documented in the canonical artifact set.
- [ ] M003: UI/UX redesign and design-system normalization — Rework the app’s public, intake, auth, and reviewer surfaces into a simpler, more modern, sober, non-futuristic system with reusable patterns.
- [ ] M004: Pattern analysis and structured linking — Duplicate detection, clustering, and reviewer-side pattern analysis surface repeat abuse more effectively.
- [ ] M005: External collaboration and controlled publishing — Partner workflows, structured exports, and broader controlled visibility are added.
- [ ] M006: Resilience, governance, and launch hardening — Hosting, governance, recovery, and production-readiness are hardened for hostile conditions.
