---
id: M002
provides:
  - Truthful live-first Supabase wiring across intake, reviewer, and public record surfaces, plus a canonical artifact-producing verification harness that proves blocked live prerequisites explicitly and removes silent demo/local fallback from the main loop.
key_decisions:
  - Disable silent demo/local fallback on the main intake, reviewer, and public record loop and treat live-path blocking as a first-class visible outcome.
  - Use one canonical `verify:end-to-end-live-supabase` proof surface plus shared intake/reviewer/public telemetry as the authoritative observability language.
patterns_established:
  - Carry source, fallback-disabled state, completed phases, blocking phase, and redacted operator diagnostics from service seams directly into route/UI observability instead of re-deriving state from generic errors.
  - Define reviewer persistence success by post-write reload through the existing live-read seam, not optimistic in-memory state or isolated write acknowledgements.
  - Treat blocked live verification runs as valid proof artifacts when they are explicit, phase-attributed, and clearly state that no fallback was used.
observability_surfaces:
  - front-end/src/app/intake/data-access/intake.service.ts telemetry
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts telemetry
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.ts telemetry
  - intake, reviewer, and public observability cards
  - front-end/scripts/verify-end-to-end-live-supabase.mjs
  - front-end/.artifacts/verify-end-to-end-live-supabase/
requirement_outcomes:
  - id: R029
    from_status: active
    to_status: validated
    proof: "`pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed reviewer service + routed proof for live queue reads, blocked-live-read attribution, and no silent demo/local fallback; `pnpm --dir front-end run build` also passed."
  - id: R030
    from_status: active
    to_status: validated
    proof: "`pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed reviewer service + routed proof for live case-detail reads, dependency-attributed blocked states, and redacted diagnostics; `pnpm --dir front-end run build` also passed."
  - id: R031
    from_status: active
    to_status: validated
    proof: "`pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed reviewer persistence proof for live moderation writes, blocked/partial telemetry, and reload-visible state; `pnpm --dir front-end run build` also passed."
  - id: R032
    from_status: active
    to_status: validated
    proof: "`pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed proof for live publication-candidate writes with preserved persisted row shape and reload-visible reviewer state; `pnpm --dir front-end run build` also passed."
  - id: R033
    from_status: active
    to_status: validated
    proof: "`pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18) passed live-only public list proof, and `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` passed truthful blocked public proof; `pnpm --dir front-end run build` also passed."
  - id: R034
    from_status: active
    to_status: validated
    proof: "`pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` (2026-03-18) passed bounded slug/detail proof against live-only public reads, and `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts` passed blocked detail/list truthfulness coverage; `pnpm --dir front-end run build` also passed."
  - id: R036
    from_status: active
    to_status: validated
    proof: "Public service/route proof plus upstream reviewer proof on 2026-03-18 verified source, liveReadStatus, fallbackDisabled, blockingPhase, completedPhases, and observability-card rendering through `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`, `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts`, `pnpm --dir front-end run test:reviewer-moderation`, and `pnpm --dir front-end run build`."
duration: ~1 day across S01-S06
verification_result: blocked
completed_at: 2026-03-18T12:34:10-04:00
---

# M002: Live Supabase truthfulness and verification

**Witness Ledger’s main intake, reviewer, and public record loop now tells the truth about live Supabase usage and failure states, but the milestone did not fully clear because the required successful live end-to-end walkthrough is still blocked at reviewer sign-in.**

## What Happened

M002 successfully converted the product’s main loop from a misleading live/demo blend into a live-first, failure-visible system. Across S01-S04, the intake write path, reviewer queue/detail read path, reviewer moderation/publication save path, and public actor list/detail read path were all rewired so Supabase is the only authoritative main-path source. Silent demo/local fallback was removed from those production surfaces, and each seam now carries explicit source/status telemetry such as blocking phase, completed phases, fallback-disabled state, read/write status, and redacted operator diagnostics.

The slices also aligned UI behavior with service truth. Intake, reviewer, and public routes now render observability from the service seams directly on both success and failure branches instead of reconstructing state from empty results or generic errors. That means blocked live reads and writes remain visible and attributable rather than being hidden behind generic “try again later” experiences or false local/demo success.

S03 and S04 completed the persistence and public-read halves of the loop by making reviewer writes reload-authoritative and by consuming persisted `publication_candidates` through a bounded public publication seam. That gave the milestone a coherent live-path contract from anonymous intake through reviewer moderation to public display.

S05 then assembled those slice-level contracts into one canonical proof surface: `pnpm --dir front-end run verify:end-to-end-live-supabase`. The harness owns preflight, live walkthrough orchestration, and artifact emission under `front-end/.artifacts/verify-end-to-end-live-supabase/`, so blocked runs become durable evidence instead of opaque command failures. The assembled Angular proof boundary in `front-end/src/app/end-to-end-publication-proof.spec.ts` now covers both happy-path composition and no-fallback blocked-state truth.

However, S06 proved the milestone’s remaining gap. The latest canonical live rerun reached the real runtime and attempted reviewer credential bootstrap, but `/auth/sign-in` did not retain typed email input, keystrokes spilled into the password field, no auth request was emitted, and the harness never left the sign-in route. So M002 delivered truthful live-path wiring, observability, and canonical proof infrastructure, but it did not achieve the required successful real intake → moderation → publication walkthrough.

## Cross-Slice Verification

Success criteria status:

- **A reporter can submit an intake report and the result truthfully reflects the real live Supabase write path.** Met.
  - Evidence: S01 passed `pnpm --dir front-end run test:intake-live-write`, `pnpm --dir front-end run build`, and `pnpm --dir front-end run verify:intake-live-supabase` with live-env readiness and no-fallback posture.
- **A reviewer can load queue and case detail data from live Supabase records.** Met.
  - Evidence: S02 passed `pnpm --dir front-end run test:reviewer-moderation` and `pnpm --dir front-end run build`, proving live queue/detail reads plus blocked-live-read visibility.
- **A reviewer can change moderation status and persist publication candidate data to live Supabase.** Met.
  - Evidence: S03 passed `pnpm --dir front-end run test:reviewer-moderation` and `pnpm --dir front-end run build`, proving live moderation writes, publication-candidate writes, blocked/partial telemetry, and reload-visible persistence.
- **A public visitor can load actor list and actor detail pages from live publication data in Supabase.** Met.
  - Evidence: S04 passed targeted public service and route specs plus `pnpm --dir front-end run test:reviewer-moderation` and `pnpm --dir front-end run build`, proving bounded live-only public reads and blocked no-fallback behavior.
- **The full intake → moderation → publication loop is exercised once against the real Supabase-backed path.** Not met.
  - Evidence against completion: S06’s latest canonical artifact set at `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-45-06-167Z/` shows reviewer bootstrap blocked at `/auth/sign-in` before queue visibility, moderation, publication, or public verification could complete.
- **Production-path breakage no longer masquerades as success through silent demo/local fallback.** Met.
  - Evidence: S01-S05 consistently removed silent fallback from intake, reviewer, and public surfaces; blocked-state specs and canonical harness artifacts now explicitly state fallback-disabled/no-fallback behavior.

Definition of done check:

- All slices marked done in the roadmap: **yes**, S01-S06 are marked `[x]` with S06 explicitly recording a blocked outcome.
- All slice summaries exist: **yes**.
- Intake, reviewer, and public record services are wired to live Supabase on the main loop: **yes**, per S01-S04 outputs and verification.
- Production-path silent demo fallback removed from those surfaces: **yes**.
- Relevant surfaces expose truthful source/status or explicit live-path failure state: **yes**.
- Success criteria re-checked against live behavior, not just mocks: **partially**.
  - Slice-level live truthfulness and blocked harness behavior were re-checked, but the required successful live walkthrough remained blocked.
- Final integrated acceptance scenarios pass against the real Supabase-backed loop: **no**.
  - The reviewer sign-in runtime defect prevents milestone-level acceptance from passing.

## Requirement Changes

- R029: active → validated — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed live reviewer queue proof and `pnpm --dir front-end run build` passed.
- R030: active → validated — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed live reviewer case-detail proof and `pnpm --dir front-end run build` passed.
- R031: active → validated — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed live moderation persistence proof and `pnpm --dir front-end run build` passed.
- R032: active → validated — `pnpm --dir front-end run test:reviewer-moderation` (2026-03-18) passed live publication-candidate persistence proof and `pnpm --dir front-end run build` passed.
- R033: active → validated — targeted public service/route specs passed on 2026-03-18 and `pnpm --dir front-end run build` passed.
- R034: active → validated — targeted public service/route specs plus assembled public proof passed on 2026-03-18 and `pnpm --dir front-end run build` passed.
- R036: active → validated — public + reviewer telemetry proof passed on 2026-03-18 across targeted specs and build.

Requirements that did **not** transition:
- R027 remains active because the slice summaries prove truthful intake live-write behavior and readiness/no-fallback framing, but the milestone closeout evidence does not record one completed fresh live browser submission artifact.
- R028 remains active because truthful intake failure/success behavior is established contractually, but the milestone’s blocked end-to-end outcome prevents closing the whole milestone on live walkthrough proof.
- R035 remains active because no-fallback behavior is strongly evidenced across slices, but the milestone still lacks the fully successful assembled live walkthrough required to close M002 cleanly.
- R037 remains active because operator-visible failure states are implemented and proven in slices, but the milestone summary keeps it open alongside the blocked assembled proof bar.
- R038 remains active because the required successful live intake → moderation → publication walkthrough did not complete.

## Forward Intelligence

### What the next milestone should know
- The service/UI observability seam is now the stable contract: intake, reviewer, and public surfaces all carry source, fallback-disabled state, completed phases, blocking phase, and redacted diagnostics directly from their services. Reuse that language instead of inventing a second status model.
- The canonical proof surface is `pnpm --dir front-end run verify:end-to-end-live-supabase`; future live-loop work should extend or rerun that command, not create a new ad hoc walkthrough.
- The remaining blocker is localized to runtime reviewer sign-in behavior, not missing env, missing preflight checks, or demo-fallback masking.

### What's fragile
- `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-45-06-167Z/summary.json` and `timeline.log` — they document that `/auth/sign-in` currently fails before auth is attempted, so any future “M002 is done” claim is untrustworthy unless this exact blocker is cleared and a fresh successful artifact set is produced.
- Reviewer/public proof specs depend on explicit observability card copy and telemetry shape — they are intentionally strict, so wording or structural UI refactors can break proof even if product behavior is unchanged.

### Authoritative diagnostics
- `front-end/.artifacts/verify-end-to-end-live-supabase/` — first stop for milestone-level truth because each canonical run writes durable blocked/success evidence.
- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — authoritative definition of what counts as ready, blocked, and proved for the assembled live loop.
- `ReviewerModerationService.telemetry()`, `PublicActorRecordsService.telemetry()`, and `IntakeService.telemetry()` — trustworthy runtime signals because the UI and specs now render/assert them directly.

### What assumptions changed
- Original assumption: once silent fallback was removed and slice tests passed, the live walkthrough would mostly be an environment/bootstrap exercise. — What actually happened: the remaining blocker is a real runtime sign-in/input defect on `/auth/sign-in`.
- Original assumption: blocked proof mainly reflected missing prerequisites. — What actually happened: blocked artifact sets can also surface genuine runtime product defects and are therefore part of the milestone’s most valuable evidence.

## Files Created/Modified

- `.gsd/milestones/M002/M002-SUMMARY.md` — final milestone closeout summary with cross-slice verification, requirement outcomes, blocked acceptance status, and forward intelligence.
- `.gsd/REQUIREMENTS.md` — updated M002 requirement statuses and validation notes to reflect which transitions were truly proven and which remain active because the assembled live walkthrough is still blocked.
- `.gsd/PROJECT.md` — updated milestone sequence and current state to reflect that M002 delivered truthful live-path wiring but did not fully clear the live end-to-end success bar.
- `.gsd/KNOWLEDGE.md` — appended the sign-in/runtime blocker lesson and the rule to inspect canonical artifact output first when live walkthrough proof stalls.
