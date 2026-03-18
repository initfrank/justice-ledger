# S06: Successful live end-to-end Supabase walkthrough proof

**Goal:** Execute the canonical `pnpm --dir front-end run verify:end-to-end-live-supabase` harness in a fully prepared live environment, produce one successful artifacted walkthrough of the real intake → reviewer → publication → public loop, and link that proof into milestone closeout records.
**Demo:** Starting from a prepared live app + live Supabase + real reviewer auth session, the canonical harness submits a real intake through `/intake`, reviews and persists moderation/publication data through `/dashboard`, confirms the published record on `/actores` and `/actores/:slug`, and leaves a timestamped success artifact set under `front-end/.artifacts/verify-end-to-end-live-supabase/` that milestone records reference directly.

## Must-Haves

- The slice uses the existing canonical proof surface `pnpm --dir front-end run verify:end-to-end-live-supabase` and does not introduce a second walkthrough command or alternate truth vocabulary.
- One successful live run writes the expected artifact set (`summary.json`, `timeline.log`, `trace.zip`, `public-list.png`, `public-detail.png`, `final-page.png`) and that run is referenced from milestone closeout artifacts/requirements.
- Any blocker discovered during the real run is handled in the smallest possible seam, preserving explicit blocked diagnostics and no-fallback behavior.
- Slice output directly advances the remaining active assembled-proof requirement this slice supports: `R038`.

## Proof Level

- This slice proves: final-assembly
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `pnpm --dir front-end run verify:end-to-end-live-supabase`
- `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- `pnpm --dir front-end run build`
- Artifact inspection of the latest successful directory under `front-end/.artifacts/verify-end-to-end-live-supabase/` confirms `summary.json`, `timeline.log`, `trace.zip`, `public-list.png`, `public-detail.png`, and `final-page.png` are present and the summary shows all walkthrough stages completed successfully.

## Observability / Diagnostics

- Runtime signals: harness preflight/readiness phases, stage-by-stage walkthrough timeline, reviewer/public observability cards, artifacted success/blocked summaries.
- Inspection surfaces: `front-end/scripts/verify-end-to-end-live-supabase.mjs`, `front-end/.artifacts/verify-end-to-end-live-supabase/`, the canonical verification command output, and milestone summary/requirements records.
- Failure visibility: explicit `blockingPhase`, completed stages, saved screenshots/trace, and structured `summary.json`/blocked diagnostics when the live run cannot finish.
- Redaction constraints: keep Supabase credentials, reviewer credentials, and browser session state outside source control; summaries may reference env key names and artifact paths but must not echo secret values or session contents.

## Integration Closure

- Upstream surfaces consumed: `front-end/scripts/verify-end-to-end-live-supabase.mjs`, `front-end/src/app/end-to-end-publication-proof.spec.ts`, reviewer auth/session seams, reviewer dashboard/case-detail observability surfaces, public actor list/detail observability surfaces, and `.gsd/milestones/M002/slices/S05/S05-UAT.md`.
- New wiring introduced in this slice: environment/session preparation and milestone-closeout linkage to one successful artifacted canonical run; minimal harness hardening only if the real walkthrough exposes a true harness defect.
- What remains before the milestone is truly usable end-to-end: nothing once the successful canonical run exists, its artifacts are captured, and closeout records point to that proof.

## Tasks

- [x] **T01: Prepare the live verification environment and harden the canonical harness only where the real run proves it brittle** `est:1.5h`
  - Why: S06 only succeeds if the existing canonical command can actually start and traverse the real runtime with truthful readiness signals; the first increment is to supply the missing live prerequisites, run the command unchanged first, and then apply only minimal fixes if a real harness/auth/readiness defect appears.
  - Files: `front-end/scripts/verify-end-to-end-live-supabase.mjs`, `front-end/src/app/core/auth/data-access/auth.service.ts`, `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts`, `front-end/package.json`
  - Do: Securely collect and apply any missing local env secrets/session prerequisites needed for `verify:end-to-end-live-supabase`; run the canonical command unchanged first; inspect the latest artifact directory to determine whether any failure is still just environment readiness or a genuine harness/runtime defect; if the live run exposes brittleness, patch only the smallest seam needed (likely harness preflight/session bootstrap/auth readiness or a selector/readiness assumption) while preserving the same canonical command, artifact location, and no-fallback blocked diagnostics.
  - Verify: `pnpm --dir front-end run verify:end-to-end-live-supabase` reaches the real browser walkthrough and either completes successfully or fails for a newly identified stage-specific reason with updated structured artifacts; if code changed, also run `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
  - Done when: The canonical command can execute against the prepared live environment without preflight ambiguity, and any code changes are limited to real-run hardening that preserves the canonical proof surface and truthful diagnostics.
- [ ] **T02: Capture the successful artifact set and wire the proof into milestone closeout records** `est:45m`
  - Why: S06 is complete only when one successful live run exists as durable evidence and the milestone records explicitly point at that proof instead of only the earlier blocked-run evidence.
  - Files: `front-end/.artifacts/verify-end-to-end-live-supabase/`, `.gsd/REQUIREMENTS.md`, `.gsd/milestones/M002/M002-ROADMAP.md`, `.gsd/milestones/M002/slices/S06/S06-SUMMARY.md`
  - Do: Re-run the canonical command until one full successful artifact directory is produced; inspect `summary.json`, `timeline.log`, and the required screenshots/trace to confirm the full intake → reviewer → publication → public chain completed; update milestone records so S06 is marked done and `R038` validation references the successful canonical run and artifact path; write the slice summary so future agents know the exact artifact directory, what passed, and what to inspect first.
  - Verify: `pnpm --dir front-end run verify:end-to-end-live-supabase`; `pnpm --dir front-end run build`; direct artifact inspection of the successful timestamped directory under `front-end/.artifacts/verify-end-to-end-live-supabase/`
  - Done when: A successful artifact directory contains the required files, milestone closeout records reference that exact proof, and the slice summary explains the final live walkthrough evidence and any remaining operational notes.

## Files Likely Touched

- `front-end/scripts/verify-end-to-end-live-supabase.mjs`
- `front-end/src/app/core/auth/data-access/auth.service.ts`
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts`
- `.gsd/REQUIREMENTS.md`
- `.gsd/milestones/M002/M002-ROADMAP.md`
- `.gsd/milestones/M002/slices/S06/S06-SUMMARY.md`
