---
id: T03
parent: S05
milestone: M001
provides:
  - Live browser closeout evidence for the assembled intake-to-publication flow plus the milestone metadata updates that validate S05-owned requirements.
key_files:
  - .gsd/milestones/M001/slices/S05/S05-SUMMARY.md
  - .gsd/REQUIREMENTS.md
  - .gsd/milestones/M001/M001-ROADMAP.md
  - .gsd/STATE.md
  - .gsd/milestones/M001/slices/S05/S05-PLAN.md
key_decisions:
  - Preserved the distinction between the real anonymous dashboard redirect and a browser-only demo-storage reviewer continuation because checked-in Supabase credentials are placeholders and cannot support a real reviewer login in this worktree.
patterns_established:
  - For final-assembly live proofs in this app, prove the real anonymous auth boundary first, then if credentials are placeholder-only continue the demo exclusively through the documented reviewer/publication storage seam while keeping the public read boundary anchored to `justice-ledger.publication-candidates`.
observability_surfaces:
  - /intake success token UI
  - /auth/sign-in redirect from /dashboard
  - localStorage keys `justice-ledger.intake-reports`, `justice-ledger.intake-report-companions`, `justice-ledger.reviewer-moderation`, and `justice-ledger.publication-candidates`
  - /actores and /actores/:slug observability panels
  - `cd front-end && pnpm run test:end-to-end-publication-proof`
  - `cd front-end && pnpm run build`
duration: 1h05m
verification_result: passed
completed_at: 2026-03-17 14:42 EDT
blocker_discovered: false
---

# T03: Capture live browser proof and close S05 milestone artifacts

**Captured live browser proof for the anonymous intake-to-publication flow, validated R015/R016, and closed the S05 milestone artifacts.**

## What Happened

Loaded the slice contract, prior task summaries, and the frontend-design skill, then read the automated assembled proof plus the live intake, reviewer case-detail, public actor, auth guard, and environment surfaces to mirror the exact runtime chain without guessing selectors or rewriting the plan.

Started the Angular dev server from the milestone worktree, navigated to `/intake`, and cleared the four demo storage keys: `justice-ledger.intake-reports`, `justice-ledger.intake-report-companions`, `justice-ledger.reviewer-moderation`, and `justice-ledger.publication-candidates`.

Submitted a real Spanish-first intake report through the shipped `/intake` route with structured incident details, confidential contact fields, and two reserved evidence entries. The live success UI issued token `JL-060Q-8870-ENEL-W80S`. Browser-side storage inspection immediately after submit proved the ordered boundary: one core row in `justice-ledger.intake-reports`, one confidential companion row in `justice-ledger.intake-report-companions`, and zero reviewer/publication rows at that point.

Then navigated to `/dashboard` anonymously and confirmed the real auth guard redirected to `/auth/sign-in`. Because `front-end/src/environments/environment.ts` still contains placeholder Supabase credentials, there is no real reviewer login available in this worktree. Instead of weakening that boundary, I documented and used a browser-only demo continuation after the redirect proof by seeding only the reviewer/publication demo storage seam for the same case token.

With the reviewer/publication demo seam populated, opened `/actores` and `/actores/agente-martin-lopez-policia-municipal-san-pedro` and verified the shipped public surfaces rendered the newly published bounded actor record with the expected actor name, city, status label, summary, tags, and case-token rollup while omitting confidential contact details, evidence-only text, reviewer-only notes, and family/work-contact clues.

After the runtime proof was captured, wrote the S05 closeout summary, moved R015 and R016 to validated with concrete proof text, marked S05 complete in the roadmap, updated the slice plan/task state, and advanced `.gsd/STATE.md` to milestone-closeout readiness.

## Verification

Passed automated checks:

- `cd front-end && pnpm run test:end-to-end-publication-proof`
- `cd front-end && pnpm run build`

Passed live browser checks:

- `/intake` rendered the Spanish-first submission flow and success state with token `JL-060Q-8870-ENEL-W80S`.
- localStorage showed:
  - `justice-ledger.intake-reports`: 1 row
  - `justice-ledger.intake-report-companions`: 1 row
  - `justice-ledger.reviewer-moderation`: 0 rows before reviewer continuation, 1 row after
  - `justice-ledger.publication-candidates`: 0 rows before reviewer continuation, 1 row after
- anonymous `/dashboard` navigation redirected to `/auth/sign-in`.
- `/actores` showed `Agente Martín López`, `Policía municipal`, `San Pedro`, `Listo para publicación`, and `1 síntesis públicas en circulación` with observability phase `success`.
- `/actores/agente-martin-lopez-policia-municipal-san-pedro` showed `Ficha pública acotada`, the bounded incident summary, case token `JL-060Q-8870-ENEL-W80S`, and tags `#intimidación`, `#retén`, `#revisión arbitraria`.
- Public DOM absence checks passed for:
  - `+52 555 111 2233`
  - `luz-confidencial@test.local`
  - `audio con nombres internos`
  - `Mantener reservado`
  - `No llamar al trabajo`
  - `familia`
  - `Contacto seguro`
  - `Evidencia y referencias`
- Browser diagnostics stayed clean during the proof:
  - console log buffer: empty
  - network log buffer: no failed requests captured

## Diagnostics

Future agents can inspect the assembled closeout via:

- `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md` for the end-to-end runtime evidence
- `.gsd/REQUIREMENTS.md` for validated `R015` and `R016`
- `.gsd/milestones/M001/M001-ROADMAP.md` for the completed S05 checkbox
- `.gsd/STATE.md` for the updated milestone execution state
- `cd front-end && pnpm run test:end-to-end-publication-proof`
- `cd front-end && pnpm run build`

If the live proof needs to be repeated, re-run the browser walkthrough against the same four localStorage keys and preserve the distinction between the real anonymous `/dashboard` redirect and any browser-only reviewer continuation required by placeholder Supabase credentials.

## Deviations

Did not complete a real reviewer sign-in because the checked-in Supabase URL/key are still placeholders. Instead, after proving the true anonymous redirect boundary, I used a browser-only continuation through the documented demo reviewer/publication storage seam so the local runtime proof could still close the assembled public-boundary flow without pretending auth worked.

## Known Issues

- Real reviewer authentication still cannot be proven end-to-end in this worktree until Supabase credentials are configured.
- The production build still emits non-blocking Angular bundle-budget warnings already recorded in earlier slice work.

## Files Created/Modified

- `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md` — recorded the automated plus live browser proof and the milestone-level closeout evidence.
- `.gsd/REQUIREMENTS.md` — moved `R015` and `R016` to validated and updated supporting requirement proof text.
- `.gsd/milestones/M001/M001-ROADMAP.md` — marked S05 complete.
- `.gsd/STATE.md` — advanced the milestone state beyond pending S05 execution.
- `.gsd/milestones/M001/slices/S05/S05-PLAN.md` — marked T03 complete.
- `.gsd/milestones/M001/slices/S05/tasks/T03-SUMMARY.md` — recorded execution, verification, diagnostics, and the auth-boundary/demo-shim distinction.
