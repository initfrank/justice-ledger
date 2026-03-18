# S05: End-to-end Supabase proof and failure visibility

**Goal:** Prove the assembled live Supabase loop end to end so one real intake can be submitted, reviewed, moderated/published, and then observed on the public actor pages through the existing truthful intake, reviewer, and public seams.
**Demo:** A named rerunnable verification command and a live walkthrough drive `/intake` → reviewer queue/detail → moderation/publication save → `/actores` and `/actores/:slug`, and when the live path is blocked they surface the existing explicit no-fallback diagnostics instead of silently passing on demo/local data.

## Must-Haves

- Add a canonical S05 verification surface in `front-end/package.json` and `front-end/scripts/` that preflights Supabase/runtime readiness, names the assembled proof flow, and fails clearly when the live environment is not ready.
- Add automated proof coverage that preserves blocked/no-fallback truthfulness while introducing the assembled live-loop success contract for intake → reviewer → publication → public visibility.
- Add a rerunnable live walkthrough or browser harness that exercises the real app entrypoints and records the authoritative telemetry/status signals already rendered by the intake, reviewer, and public surfaces.
- Preserve R035 and R037 across the assembled loop: silent demo/local fallback remains a failure, and blocked phases stay inspectable with redacted operator diagnostics.

## Proof Level

- This slice proves: final-assembly
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- `pnpm --dir front-end run verify:end-to-end-live-supabase`
- `pnpm --dir front-end run verify:end-to-end-live-supabase` with one or more required env/session prerequisites intentionally absent to confirm explicit blocked reasons are emitted for the assembled proof surface.
- `pnpm --dir front-end run build`

## Observability / Diagnostics

- Runtime signals: existing service telemetry fields across the loop (`fallbackDisabled`, `blockingPhase`, `completedPhases`, `writeStatus`, `readbackStatus`, `liveReadStatus`, `liveWriteStatus`, `source`, `lastAction`, and redacted operator diagnostics).
- Inspection surfaces: `front-end/scripts/verify-end-to-end-live-supabase.mjs`, `front-end/src/app/end-to-end-publication-proof.spec.ts`, intake/reviewer/public observability cards, and the browser/live walkthrough artifact output.
- Failure visibility: preflight readiness failure, phase-attributed blocked status on each surface, reload-confirmed persistence state, and public list/detail source truth.
- Redaction constraints: never print secrets or confidential contact content; keep operator diagnostics structural/redacted and public/reporter copy generic.

## Integration Closure

- Upstream surfaces consumed: `IntakeService` live-write telemetry, `ReviewerModerationService` live read/write telemetry and reload-confirmed persistence, `PublicActorRecordsService` live-read telemetry, `SupabaseService` readiness contract, and routed entrypoints in `front-end/src/app/app.routes.ts`.
- New wiring introduced in this slice: a named end-to-end verification command plus preflight/walkthrough harness that composes the existing route/service truthfulness seams into one final proof flow.
- What remains before the milestone is truly usable end-to-end: nothing, if the named verification and walkthrough pass against the configured live Supabase project.

## Tasks

- [x] **T01: Add the named end-to-end verification command and live preflight harness** `est:1.5h`
  - Why: S05 needs a canonical rerunnable entrypoint for R038 so the assembled live loop is not proven only by ad hoc manual steps or slice-local commands.
  - Files: `front-end/package.json`, `front-end/scripts/verify-end-to-end-live-supabase.mjs`, `front-end/scripts/verify-intake-live-supabase.mjs`, `front-end/src/app/core/services/supabase.service.ts`
  - Do: Add `verify:end-to-end-live-supabase` to `front-end/package.json`; create a Supabase/live-runtime preflight script in `front-end/scripts/` that checks required env/session prerequisites, names the full `/intake` → `/dashboard` → `/actores` flow, and reports actionable blocked reasons without exposing secrets; reuse the S01 verification style where sensible instead of inventing a separate status language.
  - Verify: `pnpm --dir front-end run verify:end-to-end-live-supabase`
  - Done when: the workspace has one documented, rerunnable command for S05 that either confirms the environment is ready for the live loop or fails with explicit preflight diagnostics tied to the assembled proof surface.
- [x] **T02: Expand automated proof to cover assembled success and blocked no-fallback truth** `est:2h`
  - Why: The current cross-slice proof only covers blocked behavior; S05 must add an automated contract that proves both real-loop success expectations and preserved failure visibility without relying on manual interpretation.
  - Files: `front-end/src/app/end-to-end-publication-proof.spec.ts`, `front-end/src/app/intake/intake-flow.spec.ts`, `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`, `front-end/package.json`
  - Do: Reframe `end-to-end-publication-proof.spec.ts` as the assembled proof boundary; keep blocked/no-fallback assertions for R035/R037, add success-path contract coverage that stitches together intake, reviewer, and public telemetry expectations at the spec level, and update any supporting routed specs only where needed so the slice verification command names real files and assertions instead of broad heuristics.
  - Verify: `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
  - Done when: the automated proof files explicitly assert assembled live-loop success expectations and blocked no-fallback visibility across intake, reviewer, and public surfaces, with passing targeted test output.
- [ ] **T03: Implement the live walkthrough harness and artifact the end-to-end proof** `est:2h`
  - Why: R038 and D010 require one real walkthrough against the configured Supabase-backed app, not just service/routed specs, so the slice must exercise the actual routes and capture truthful runtime evidence.
  - Files: `front-end/scripts/verify-end-to-end-live-supabase.mjs`, `front-end/package.json`, `front-end/src/app/app.routes.ts`, `front-end/src/app/end-to-end-publication-proof.spec.ts`, `.gsd/milestones/M002/slices/S05/tasks/`
  - Do: Extend the verification harness to drive or orchestrate a live walkthrough against the running app entrypoints (`/intake`, reviewer case flow, `/actores`, `/actores/:slug`), using the existing observability cards/telemetry as assertion targets; capture rerunnable artifact output or stepwise evidence for success and blocked cases; keep selectors and checks anchored to existing route observability surfaces rather than brittle cosmetic text. Relevant skills for executors: `agent-browser` for browser-driven verification and `test` for keeping the automated proof aligned with existing Angular test patterns.
  - Verify: `pnpm --dir front-end run verify:end-to-end-live-supabase && pnpm --dir front-end run build`
  - Done when: one rerunnable live walkthrough exercises the real Supabase-backed loop end to end, records whether each stage used the live path or blocked with no fallback, and the build still passes.

## Files Likely Touched

- `front-end/package.json`
- `front-end/scripts/verify-end-to-end-live-supabase.mjs`
- `front-end/src/app/end-to-end-publication-proof.spec.ts`
- `front-end/src/app/intake/intake-flow.spec.ts`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`
- `front-end/src/app/app.routes.ts`
- `.gsd/milestones/M002/slices/S05/tasks/T01-PLAN.md`
- `.gsd/milestones/M002/slices/S05/tasks/T02-PLAN.md`
- `.gsd/milestones/M002/slices/S05/tasks/T03-PLAN.md`
