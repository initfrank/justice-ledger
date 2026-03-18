---
id: T01
parent: S03
milestone: M002
provides:
  - Reviewer moderation/publication writes now use a live-write-first service contract with explicit write-phase telemetry, no silent demo/local save fallback, and partial-failure diagnostics for post-write confirmation.
key_files:
  - front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
  - .gsd/milestones/M002/slices/S03/S03-PLAN.md
key_decisions:
  - Reused the S02 telemetry vocabulary for reviewer writes by extending it with liveWriteStatus, completedWritePhases, and blocking phases that can span save and reload confirmation.
  - Kept reviewer save truth authoritative to the Supabase seam and treated failed post-write readback as partial persistence rather than optimistic success.
patterns_established:
  - Reviewer saves must verify persisted state through the same live-read seam used for case/queue reads instead of trusting in-memory updates.
observability_surfaces:
  - ReviewerModerationService.telemetry()
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
  - pnpm --dir front-end run test:reviewer-moderation
  - .gsd/milestones/M002/slices/S03/S03-PLAN.md verification section
duration: ~2h
verification_result: failed
completed_at: 2026-03-18T15:23:30-04:00
blocker_discovered: false
---

# T01: Harden the reviewer live-write contract and persistence diagnostics

**Refactored reviewer save logic to a live-write-first contract with explicit blocked/partial persistence telemetry, but the reviewer fast gate still has three targeted fixture/test failures to resolve before slice closeout.**

## What Happened

I first applied the required pre-flight observability fix to `S03-PLAN.md` by adding an explicit slice verification bullet for inspectable failure diagnostics, so the slice plan itself now requires at least one assertion over failing write/readback phase state.

Then I loaded the relevant `best-practices` and `vercel-react-best-practices` skills and used them to guide the implementation toward truthful failure handling and reload-driven state confirmation rather than optimistic local updates.

On the code path itself, I expanded `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` so reviewer telemetry now carries live write status, write source, completed write phases, mixed read/write blocking phases, and structured operator metadata for save actions. That new contract lets downstream consumers distinguish blocked writes from partial writes where the initial persistence succeeded but later confirmation failed.

In `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, I removed the main reviewer save path’s demo/local persistence behavior. `updateModerationStatus()` and `savePublicationCandidate()` now enter a live-write flow that:
- requires Supabase readiness with explicit no-fallback blocking telemetry,
- writes reviewer moderation/publication rows through Supabase,
- performs per-table readback confirmation,
- then reloads case + queue through the existing live-read seam to prove persisted state rather than trusting in-memory mutation,
- reports blocked vs partial outcomes with completed write phases and a failing phase.

I also updated `front-end/src/app/features/dashboard/pages/home/home.component.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, and `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` just enough to accept the widened telemetry contract without changing the routed UI behavior beyond phase-label typing compatibility.

Finally, I rewrote `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` to cover the intended service contract: successful moderation save, successful publication save with reload-visible row shape, missing-config/client blocked writes, and partial-persistence cases. The spec now reflects the intended observability shape, but three targeted expectations/fixtures still need correction before the fast gate passes.

## Verification

I ran the named reviewer fast gate repeatedly:
- `pnpm --dir front-end run test:reviewer-moderation`

Current result: **failed**.

What is already working:
- routed reviewer workflow specs still compile and pass under the widened telemetry contract,
- several service tests now pass for live-read success and blocked read/write telemetry,
- the service implementation compiles and emits the new write telemetry structure.

What is still failing:
1. The two save-success service tests are still producing `TypeError: moderationRows.find is not a function` during post-write reload confirmation, which means the spec harness is still returning a single-row object in a branch where the live-read seam expects an array dataset.
2. The blocked-write service test still triggers a read-path `missing-client` failure first because the test setup explicitly calls `loadCase()` before the write attempt; now that write readiness is checked earlier, that test should avoid preloading the case and instead inject or mock selected state directly if needed.
3. The partial-persistence service expectation was updated to the post-write readback failure shape, but the remaining gate failures prevented full closeout validation.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~2s build + ~0.3s tests |
| 2 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~2s build + ~0.3s tests |
| 3 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~2s build + ~0.3s tests |
| 4 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~2s build + ~0.3s tests |
| 5 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~2s build + ~0.3s tests |

## Diagnostics

Primary inspection surfaces:
- `ReviewerModerationService.telemetry()` now includes `liveWriteStatus`, `writeSource`, `completedWritePhases`, mixed read/write `blockingPhase`, and structured save metadata.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` is the best contract-level proof source for the reviewer save seam.
- The current failing fixture hot spots are in `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` around the save-success and blocked-write tests.

Most useful concrete clues from the current failures:
- `moderationRows.find is not a function` means a dataset-read fixture branch is still returning a row object instead of an array.
- The blocked-write test currently preloads with `loadCase()`, which exercises the read seam before the intended write-seam assertion.

## Deviations

- I had to widen the home/case-detail phase-label helpers and the routed workflow telemetry mock because the new write phases made `blockingPhase` a mixed read/write union rather than a read-only type.
- I stopped before running `pnpm --dir front-end run build` because the named reviewer fast gate is still failing and the task instructions prioritize truthful verification over pretending completion.

## Known Issues

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` still has three failing proof cases blocking T01 closeout.
- The task has not yet reached a passing verification gate, so this summary is resumable state, not a claim of finished slice proof.

## Files Created/Modified

- `.gsd/milestones/M002/slices/S03/S03-PLAN.md` — added explicit failure-diagnostics verification coverage required by the task pre-flight note.
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — expanded reviewer telemetry/types for live write status, write phases, and structured save diagnostics.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — refactored reviewer moderation/publication saves to live-only Supabase writes with phase attribution and reload-driven confirmation.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — added/updated service proof for live save success, blocked writes, partial persistence, and reload-visible state.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — widened phase-label typing to accept mixed read/write blocking phases.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — widened phase-label typing to accept mixed read/write blocking phases.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — updated telemetry mock shape to include new write telemetry fields.
