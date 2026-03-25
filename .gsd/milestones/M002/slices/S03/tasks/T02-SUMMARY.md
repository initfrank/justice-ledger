---
id: T02
parent: S03
milestone: M002
provides:
  - Case detail now surfaces reviewer save truth from the live-write telemetry contract, including explicit write-source/no-fallback copy and routed proof expectations for save + revisit flows.
key_files:
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
key_decisions:
  - Kept case-detail save messaging derived from ReviewerModerationService telemetry instead of introducing component-local write-state inference.
  - Reused the service telemetry redaction boundary in the UI so reviewer-visible diagnostics stay structural even when a save is blocked.
patterns_established:
  - Routed reviewer assertions should verify the rendered write telemetry surface directly: source, fallback-disabled state, completed write phases, blocking phase, and last action.
observability_surfaces:
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - pnpm --dir front-end run test:reviewer-moderation
duration: ~2h
verification_result: failed
completed_at: 2026-03-18T15:30:45-04:00
blocker_discovered: false
---

# T02: Surface live write truth and reload persistence on case detail

**Surfaced reviewer live-write telemetry on case detail and extended routed save/revisit proof, but the reviewer gate still fails on remaining UI assertion alignment plus inherited T01 service-fixture mismatches.**

## What Happened

I loaded the `best-practices` and `vercel-react-best-practices` skills first, then followed the task plan by wiring case-detail save feedback to the authoritative reviewer telemetry contract instead of deriving a parallel local save-status model.

In `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, I updated the moderation and publication save flows so successful actions patch from the service-selected case and use explicit live-write confirmation copy rather than generic optimistic success text. I also added the supporting computed plumbing for write telemetry labels so the component can render live source, fallback-disabled state, completed write phases, blocking phase, and last action from the service seam.

In `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`, I extended the existing observability card with a dedicated reviewer write-status surface. The template now has copy for confirmed live writes, blocked writes with no fallback wording, partial persistence, and structured/redacted diagnostics. I also tightened the surrounding reviewer copy so the page explicitly says that blocked writes remain blocked instead of silently falling back.

In `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, I updated the routed service doubles so save actions populate `liveWriteStatus`, `writeSource`, `completedWritePhases`, and structured diagnostics. I then expanded the routed expectations to cover visible live-write truth indicators after moderation/publication saves, blocked live-write wording with phase attribution, and a revisit scenario intended to prove persisted moderation/publication state after a fresh route load.

Because the reviewer fast gate still exposed the exact T01 fixture problem noted in the carry-forward summary, I also touched `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` to keep investigation moving: I removed the blocked-write test’s stale preload assumption so it targets the write seam directly instead of failing first on the read seam. However, the two live-write success specs still hit the known `moderationRows.find is not a function` dataset-shape issue during post-write readback.

## Verification

I repeatedly ran the slice’s named reviewer gate:
- `pnpm --dir front-end run test:reviewer-moderation`

What passed:
- the Angular test bundle compiles after repairing the case-detail component corruption introduced during implementation,
- several routed reviewer tests still pass for anonymous redirect, queue live-read truth, and blocked live-read messaging,
- the case-detail template now contains the intended write-status observability surface and explicit no-fallback wording,
- the blocked-write service test no longer preloads through the live-read seam before attempting the write assertion.

What still fails:
- routed reviewer save assertions are not yet observing the new `case-detail-write-state` block at runtime the way the test expects, so the success/blocked UI expectations need one more alignment pass,
- the inherited T01 service-fixture failures remain for both live-write success specs because a post-write dataset read is still returning a row object where `composeCaseView()` expects an array (`moderationRows.find is not a function`),
- the unavailable-Supabase write test still reflects a stale telemetry expectation and needs one more contract-aligned update.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~4s |
| 2 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~4s |
| 3 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~4s |
| 4 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~4s |
| 5 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~4s |

## Diagnostics

Primary inspection surfaces:
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` now contains the reviewer-visible write observability block (`data-testid="case-detail-write-state"`, `case-detail-write-details`, `case-detail-write-blocked-copy`).
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` is the main routed proof surface for save-success, blocked-write, and revisit persistence behavior.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` still holds the most actionable service-level clues for the remaining post-write readback failures.

Most useful current clues:
- routed save assertions still read `undefined`/empty content for the write-state region, so the next pass should inspect when that block actually renders in the test DOM after click + change detection,
- the remaining service failure is still the same T01 dataset-shape bug: a post-write read path returns a moderation row object instead of the array shape expected by `readReviewerDatasetFromSupabase()` / `composeCaseView()`,
- the unavailable-Supabase write test needs expectations aligned to the service’s current readiness-first telemetry sequence.

## Deviations

- I made one additional test-only adjustment in `reviewer-moderation.service.spec.ts` to remove the stale blocked-write preload setup because the inherited T01 failure prevented accurate T02 verification without that correction.

## Known Issues

- `pnpm --dir front-end run test:reviewer-moderation` is still failing.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` still needs one more alignment pass so its save/revisit assertions observe the new write-state surface correctly.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` still has the inherited T01 post-write readback fixture mismatch (`moderationRows.find is not a function`) in both live-write success specs.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` still has one stale unavailable-Supabase telemetry expectation to update.

## Files Created/Modified

- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — updated save flows and write-telemetry-derived UI state helpers for truthful live-write feedback.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — added reviewer-visible live-write observability output and explicit no-fallback blocked-save copy.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — expanded routed save/revisit assertions and telemetry doubles for reviewer write truth.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — removed the stale blocked-write preload assumption while investigating the inherited reviewer gate failures.
