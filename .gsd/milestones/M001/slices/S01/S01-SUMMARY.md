---
id: S01
parent: M001
milestone: M001
provides:
  - Public Spanish-first anonymous intake route, structured report contract, and private case-token issuance proved against the restored Angular app.
affects:
  - S02
  - S03
  - S05
key_files:
  - front-end/src/app/app.routes.ts
  - front-end/src/app/app.config.ts
  - front-end/src/app/core/guards/auth.guard.ts
  - front-end/src/app/core/auth/data-access/auth.service.ts
  - front-end/src/app/core/services/supabase.service.ts
  - front-end/src/app/intake/models/intake-report.model.ts
  - front-end/src/app/intake/data-access/intake.service.ts
  - front-end/src/app/intake/data-access/intake.service.spec.ts
  - front-end/src/app/intake/features/intake-page/intake-page.component.html
  - front-end/src/app/intake/intake-flow.spec.ts
key_decisions:
  - Restore the real Angular app from the sibling project tree into the milestone worktree instead of fabricating a replacement scaffold.
  - Prefer Supabase persistence for intake submissions but fall back to local browser persistence when checked-in environment credentials are placeholders.
  - Preserve the anonymous/public boundary with a dedicated RouterTestingHarness proof that locks `/intake` public access and `/dashboard` auth redirection.
patterns_established:
  - In metadata-only milestone worktrees, restore the real app source first and remap planned seams to discovered files before implementing features.
  - Harden external client initialization so public anonymous UX still renders safely when Supabase credentials are unconfigured in demo worktrees.
  - Use a dedicated router integration spec as the slice-native proof target for lazy routes, route guards, and route-mounted success UI.
observability_surfaces:
  - pnpm --dir ./front-end test:intake-flow
  - pnpm --dir ./front-end build
  - pnpm --dir front-end start -- --host 127.0.0.1 --port 4200
  - IntakeService.telemetry signal for phase, validationErrors, tokenIssued, and message
  - Browser-visible token at `.token-card strong`
  - Local demo persistence key `justice-ledger.intake-reports`
drill_down_paths:
  - .gsd/milestones/M001/slices/S01/tasks/T01-SUMMARY.md
  - .gsd/milestones/M001/slices/S01/tasks/T02-SUMMARY.md
  - .gsd/milestones/M001/slices/S01/tasks/T03-SUMMARY.md
  - .gsd/milestones/M001/slices/S01/tasks/T04-SUMMARY.md
duration: ~6h
verification_result: passed
completed_at: 2026-03-17T12:55:00-04:00
---

# S01: Anonymous intake foundation

**Restored the real app, shipped a Spanish-first anonymous intake flow at `/intake`, and proved structured submission plus private token issuance without requiring reporter auth while restricted dashboard routes remain protected.**

## What Happened

S01 began with a plan/runtime mismatch: the milestone worktree only contained `.gsd` metadata, so the first task correctly stopped and recorded that the promised Angular/Supabase app was missing rather than inventing a fake scaffold. The slice then recovered by restoring the real application source from the sibling project tree into `./front-end` and mapping the actual seams that matter for this milestone: `app.routes.ts` for routing, `auth.guard.ts` and `auth.service.ts` for the restricted boundary, and `supabase.service.ts` plus environment files for persistence/runtime wiring.

With the real app restored, the slice converted the template into an intake-first public surface. The root route now leads to `/intake`, the intake UI is Spanish-first and serious in tone, and the form captures structured incident inputs plus a freeform narrative. Submission goes through `IntakeService`, which shapes a typed payload, generates a `JL-...` private case token, and attempts to persist through Supabase when configured.

Because the checked-in worktree still uses placeholder Supabase credentials, S01 also established an important operating pattern for later slices: public anonymous flows must degrade safely instead of crashing. `SupabaseService` and `AuthService` were hardened so the app still boots cleanly with placeholder credentials, public intake stays usable, anonymous dashboard access still redirects to sign-in, and submissions fall back to local browser persistence in demo mode under `justice-ledger.intake-reports` while preserving the same token/result contract future slices can consume.

The slice closed by adding durable proof, not just implementation. `front-end/src/app/intake/data-access/intake.service.spec.ts` covers the structured submission contract and token issuance mechanics, while `front-end/src/app/intake/intake-flow.spec.ts` uses `RouterTestingHarness` to exercise the real lazy routes, public intake route, visible Spanish success state, and restricted-route auth redirect together. Live browser verification confirmed the actual runtime behavior: `/intake` opened without login, a structured report submitted successfully, the success state displayed a private token, and `/dashboard` redirected the anonymous visitor to `/auth/sign-in`.

## Verification

- `pnpm --dir ./front-end test:intake-flow` — passed (`TOTAL: 2 SUCCESS`)
  - proved anonymous `/intake` access
  - proved structured submission reaches the intake contract
  - proved Spanish-first success copy and visible private token rendering
  - proved anonymous `/dashboard` access redirects to `/auth/sign-in`
- `pnpm --dir front-end build` — passed
  - bundle/style budget warnings remain, but the production build completed successfully
- Live runtime/browser verification against `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200` — passed
  - `/intake` loaded without login
  - structured Spanish-first form submission succeeded
  - success state displayed a visible private token (`JL-0ODG-L0S1-67K3-IE1P` during this closing run)
  - `/dashboard` redirected to `/auth/sign-in`
- Observability surfaces confirmed working
  - `IntakeService.telemetry` remains the authoritative state signal for idle/submitting/success/error transitions
  - success token remains visibly rendered in `.token-card strong`
  - local demo fallback persists reports under `justice-ledger.intake-reports`

## Requirements Advanced

- R001 — The anonymous reporter path now exists on a public route and is decoupled from reviewer/admin authentication.
- R002 — The intake flow now captures structured incident fields plus a narrative instead of unshaped text alone.
- R004 — Submission now returns a private case token that can anchor later follow-up work.
- R013 — The reporter-facing intake and success experience is now Spanish-first.
- R016 — S01 now contributes real intake-side proof to the milestone-level end-to-end flow, though moderation and publication slices are still pending.

## Requirements Validated

- R001 — Automated router proof plus live runtime verification showed a person can submit from `/intake` without creating or using a normal public account, while restricted routes stay auth-gated.
- R002 — Focused intake tests plus live submission verified the real flow collects structured fields and a freeform narrative.
- R004 — Automated and browser checks verified successful submission issues and visibly renders a private `JL-...` token.
- R013 — Public intake copy, validation messaging, and success state were all verified in Spanish.

## New Requirements Surfaced

- none

## Requirements Invalidated or Re-scoped

- none

## Deviations

The original slice plan assumed the worktree already contained the Angular/Supabase app and might expose a standalone `supabase/` seam. In reality, the worktree started metadata-only, so S01 first had to restore the real app from `../../../front-end`. The restored app also did not contain usable Supabase credentials or a ready anonymous-write backend in this environment, so the slice shipped a local browser fallback for demo/runtime proof rather than blocking on unavailable backend configuration.

## Known Limitations

- Demo submissions currently fall back to browser localStorage when Supabase credentials remain placeholders; S01 proves the contract and UX, not a fully provisioned backend environment.
- Auth screens remain English-first; S01 only localized the public/reporter-facing intake path.
- Build output still reports pre-existing Angular budget warnings, including the intake page style budget warning, though builds pass.
- The case token is issued and displayed, but the return/follow-up flow that consumes it is still for later slices.

## Follow-ups

- S02 should extend the established intake contract instead of replacing it: add evidence and confidential-contact handling on top of the current tokenized submission shape.
- S02/S03 should decide whether the local demo fallback remains test-only or whether a seeded Supabase environment will be provided for richer end-to-end proof.
- S03 must preserve the current `/dashboard` auth redirect behavior while layering real reviewer workflows on top.
- S05 should reuse `test:intake-flow` as one leg of milestone assembly proof rather than creating a parallel anonymous-intake verification path.

## Files Created/Modified

- `front-end/src/app/app.routes.ts` — made `/intake` the public default entry route while keeping dashboard routes auth-gated.
- `front-end/src/app/app.config.ts` — registered Spanish locale data for reporter-facing date and UI rendering.
- `front-end/src/app/core/guards/auth.guard.ts` — remained the authoritative restricted-route enforcement seam exercised by slice proof.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — hardened auth initialization so placeholder Supabase credentials do not crash anonymous public access.
- `front-end/src/app/core/services/supabase.service.ts` — hardened Supabase client initialization for unconfigured demo environments.
- `front-end/src/app/intake/models/intake-report.model.ts` — introduced the structured intake payload, result, and telemetry model contract.
- `front-end/src/app/intake/data-access/intake.service.ts` — implemented payload shaping, `JL-...` token generation, Supabase/local persistence, and telemetry.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — added focused contract coverage for structured submission and token issuance.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — added the Spanish-first intake form and success-state token presentation.
- `front-end/src/app/intake/intake-flow.spec.ts` — added the durable route/guard/success integration proof for S01.
- `front-end/package.json` — added the named `test:intake-flow` proof command.

## Forward Intelligence

### What the next slice should know
- The real app seams are now concrete: routing lives in `front-end/src/app/app.routes.ts`, restricted access still hinges on `front-end/src/app/core/guards/auth.guard.ts`, and intake persistence logic is centralized in `front-end/src/app/intake/data-access/intake.service.ts`.
- The current intake contract already includes the fields later slices will likely extend, so adding evidence or confidential-contact behavior should build from `IntakeReportFormValue`/`IntakeReportCreatePayload` rather than inventing a second submission path.
- `test:intake-flow` is the canonical rerunnable proof for this slice and should stay green as later slices add complexity.

### What's fragile
- Placeholder-credential handling in `SupabaseService` and `AuthService` — if future changes reintroduce eager Supabase assumptions, the public intake route can fail at bootstrap before any form logic runs.
- Success-state token visibility — later UI redesigns could accidentally hide `.token-card strong`, which would break both human proof and milestone continuity expectations.
- Demo fallback persistence — if local fallback behavior changes without equivalent test/runtime proof, slice verification will become environment-dependent and brittle.

### Authoritative diagnostics
- `pnpm --dir ./front-end test:intake-flow` — most trustworthy single proof because it exercises the real router, lazy routes, guard behavior, and visible success state together.
- `front-end/src/app/intake/data-access/intake.service.ts` telemetry signal — authoritative for submission phase, validation errors, and whether a token was actually issued.
- Browser verification at `/intake` then `/dashboard` — quickest live check for the public/restricted boundary that this slice owns.

### What assumptions changed
- “The milestone worktree already contains the real Angular/Supabase app.” — It did not; the slice had to restore the app from the sibling `../../../front-end` source-of-truth before feature work could begin.
- “There will be a standalone `supabase/` seam to modify.” — The restored app uses `front-end/src/app/core/services/supabase.service.ts` plus environment files instead.
- “Runtime proof will use a configured backend.” — In this worktree the checked-in environment remains placeholder-only, so S01 proves the flow via safe local fallback while preserving the Supabase-first contract.
