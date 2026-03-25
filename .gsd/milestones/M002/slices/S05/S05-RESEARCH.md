# M002/S05 — Research

**Date:** 2026-03-18

## Summary

S05 is targeted research, not deep exploration. The slice is mostly assembly work on top of patterns already established in S01-S04: live-first Supabase-only services, route-level observability cards that render service telemetry directly, and named rerunnable proof commands/specs. The active requirement this slice owns is **R038**, and it also needs to preserve **R035** and **R037** across the assembled loop so the final proof cannot quietly pass on demo/local behavior.

The main gap is that the current “end-to-end” proof file (`front-end/src/app/end-to-end-publication-proof.spec.ts`) still proves the **blocked** environment contract only: no Supabase client, no localStorage fallback, and truthful blocked public observability. S05 needs to extend the proof surface from isolated blocked-path truthfulness to an assembled live-path success proof: one intake enters through the real intake seam, becomes reviewer-visible, is moderated/published through the real reviewer seam, and is then visible on `/actores` and `/actores/:slug` through the real public seam. The safest approach is to keep the existing service telemetry vocabulary authoritative and add one named, rerunnable verification layer plus a live walkthrough instead of inventing a parallel proof language.

## Recommendation

Implement S05 as a thin orchestration/proof slice, not a service redesign.

1. **Keep existing intake, reviewer, and public services authoritative** for truth/status/failure signals.
2. **Add a named S05 verification surface** in `front-end/package.json` plus one script or browser-driven harness that explicitly exercises the full intake → reviewer → publication → public loop against the configured live Supabase project.
3. **Retain blocked/no-fallback proof** alongside the new happy-path live proof so S05 covers both “works for real” and “fails visibly for real.”
4. **Use the existing UI observability cards and telemetry fields as assertion targets** (`fallbackDisabled`, `blockingPhase`, `completedPhases`, `liveReadStatus`, `liveWriteStatus`, `source`, `operatorDiagnosticMetadata.redactedCause`) rather than deriving new status heuristics.

This follows the pattern already established by S01-S04 and aligns with D010: named rerunnable verification plus one live walkthrough is the proof bar, not isolated unit assertions.

## Implementation Landscape

### Key Files

- `front-end/src/app/end-to-end-publication-proof.spec.ts` — current cross-slice proof file, but today it only asserts truthful **blocked** behavior when Supabase is unavailable. Natural place either to split into blocked-vs-live proof coverage or to keep as the “truthfulness regression” half while a new live proof entrypoint is added.
- `front-end/package.json` — currently exposes `test:intake-live-write`, `test:reviewer-moderation`, and `verify:intake-live-supabase`, but nothing named for full end-to-end live proof. S05 should add the canonical rerunnable command(s).
- `front-end/scripts/verify-intake-live-supabase.mjs` — existing pattern for a named verification script that checks env readiness and documents proof expectations. S05 can mirror this shape with a milestone-level verification script or use it as the preflight step before browser/live execution.
- `front-end/src/app/intake/data-access/intake.service.ts` — authoritative intake success contract. Important fields for S05 proof: `storage`, `writeStatus`, `readbackStatus`, `completedPhases`, `blockingPhase`, `fallbackDisabled`, `operatorDiagnostic`. Success is write-completion, not anonymous readback.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — authoritative reviewer read/write contract. Important for S05 proof: `loadQueue()`, `loadCase()`, `updateModerationStatus()`, `savePublicationCandidate()`, plus `telemetry()` fields for live read/write status and reload confirmation.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — authoritative public read contract. S05 should assert `loadRecords()` / `loadRecordBySlug()` outcomes and the public telemetry shape instead of reconstructing public state.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — best routed/UI proof reference for reviewer queue/detail and write-state observability. Useful as the model for what a browser/live walkthrough should visibly confirm.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — best routed/UI proof reference for public list/detail observability, including the distinction between success, blocked, and slug-miss states.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — confirms the reviewer UI already renders write feedback directly from service telemetry. S05 should not add a second save-state model.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` — confirms the public detail page already has explicit live-read success / blocked / no-match states, which should be used as final proof targets.
- `front-end/src/app/core/services/supabase.service.ts` — critical runtime constraint: the client only exists when `environment.SUPABASE.SUPABASE_URL` and `environment.SUPABASE.SUPABASE_KEY` are configured. Any browser/live proof must start with a configuration/readiness preflight.

### Build Order

1. **Define the S05 verification contract first** in `front-end/package.json` and, if needed, a new `front-end/scripts/verify-end-to-end-live-supabase.*` preflight script.
   - This unblocks all downstream work by establishing what “rerunnable proof” means and avoids overloading existing slice-specific commands.
2. **Decide how to divide proof responsibilities**:
   - keep `src/app/end-to-end-publication-proof.spec.ts` as the blocked/no-fallback regression gate, and
   - add a separate live proof path for actual Supabase-backed success, likely browser-driven.
3. **Build the live orchestration proof** against existing routes/services rather than new app seams.
   - Entry points already exist in `src/app/app.routes.ts`: `/intake`, `/dashboard`, `/actores`, `/actores/:slug`.
   - Preferred flow: submit via `/intake` → authenticate reviewer (existing auth path) → open `/dashboard/cases/:token` → save moderation/publication → verify `/actores` and `/actores/:slug`.
4. **Finish with explicit failure-visibility checks** so S05 proves both success and truthful blockage.
   - The slice should not regress the blocked/no-fallback branch while adding the happy path.

### Verification Approach

Fast regression gates already available:
- `pnpm --dir front-end run test:intake-live-write`
- `pnpm --dir front-end run test:reviewer-moderation`
- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- `pnpm --dir front-end run build`

S05 should add and use a named proof command, likely one or both of:
- `pnpm --dir front-end run verify:end-to-end-live-supabase` — preflight + live walkthrough/harness entrypoint
- `pnpm --dir front-end run test:end-to-end-live-proof` (or equivalent) — if a stable automated harness is added

Observable success criteria for the live walkthrough/harness:
- `/intake` submission succeeds with live-path truth, not demo/local fallback.
- reviewer queue/detail show the new case from Supabase (`source: supabase`, live read success).
- reviewer moderation/publication save surfaces show live write success and reload-confirmed persistence.
- `/actores` shows the published actor derived from `publication_candidates`.
- `/actores/:slug` resolves the published actor detail and shows live-read success.

Observable failure criteria to preserve:
- if live config/client/auth/policy/schema blocks the flow, surfaces show explicit blocked status, `fallbackDisabled`, and phase-attributed observability instead of silently passing on demo/local data.

## Constraints

- `SupabaseService` only creates a client when environment values are configured; S05 proof must preflight env readiness before claiming live verification.
- Current Angular/Karma test setup is good for service/route contract tests but is not, by itself, a real live-browser proof harness; S05 likely needs a script/browser walkthrough layer instead of forcing everything into `ng test`.
- Public and reporter messaging must remain generic while operator-facing truth remains explicit (D011). Existing observability-card pattern already satisfies this and should be reused.
- Do not reintroduce demo/local storage on the main loop. S05 proof must treat silent fallback as a failure, not as test convenience.

## Common Pitfalls

- **Treating anonymous/post-write readback as the intake success boundary** — S01 already proved this is wrong. For S05, intake success is required writes completed; readback availability is separate telemetry.
- **Trusting reviewer save responses without reload confirmation** — S03 made reload-confirmed persistence the contract. The end-to-end proof should verify post-write reload/read state, not optimistic UI only.
- **Using the current `end-to-end-publication-proof.spec.ts` name as evidence of live success** — today it proves blocked no-fallback behavior only. The planner should avoid assuming it already satisfies R038.
- **Inventing a new proof/status language in the UI** — existing route observability cards already render the authoritative service telemetry directly.

## Open Risks

- Reviewer authentication for a real live walkthrough is not covered by the current service/unit proof surface; S05 may need secure environment/session handling to make a live reviewer session rerunnable.
- The live Supabase project may still have policy/schema mismatches that only appear when the full loop is exercised sequentially. S05 should preserve artifact-quality diagnostics if the happy path fails mid-loop.
- If the planner chooses browser automation, refs/selectors must target the existing routed UI observability/test IDs rather than brittle cosmetic text only.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Browser automation / live walkthrough | `agent-browser` | available |
| Angular/Karma/Jasmine verification | `test` | available |

## Sources

- Existing live-proof gap confirmed by `front-end/src/app/end-to-end-publication-proof.spec.ts`, which currently asserts blocked/no-fallback behavior with `SupabaseService.supabaseClient = null` rather than a real happy-path loop. (source: repo file)
- Named verification precedent confirmed by `front-end/scripts/verify-intake-live-supabase.mjs` and `front-end/package.json`. (source: repo files)
- Reviewer/public observability assertions confirmed by `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` and `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`. (source: repo files)
