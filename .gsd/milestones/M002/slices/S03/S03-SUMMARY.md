---
id: S03
parent: M002
milestone: M002
provides:
  - Live reviewer moderation and publication-candidate writes now persist through Supabase-only save paths, expose truthful blocked/partial/success telemetry on case detail, and are re-confirmed through reload instead of optimistic local state.
requires:
  - slice: S02
    provides: Reviewer queue/detail live-read composition and the existing reviewer observability seam for source, blocking phase, fallback-disabled state, and redacted diagnostics.
affects:
  - S04
  - S05
key_files:
  - front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - .gsd/KNOWLEDGE.md
key_decisions:
  - Kept Supabase as the only authoritative main-path persistence source for reviewer moderation and publication saves, with no silent demo/local save fallback.
  - Treated post-write readback/reload failures as partial persistence and surfaced them explicitly through the existing reviewer telemetry seam instead of implying success.
  - Reused the S02 observability card and telemetry contract on case detail rather than inventing a parallel component-local save status model.
patterns_established:
  - Reviewer saves must be confirmed by re-entering the same live-read seam used for queue/detail composition so persisted state, not in-memory mutation, defines success.
  - Reviewer write-path specs must return single-row objects for direct write/readback calls, then switch back to array datasets for post-write queue/detail reload confirmation.
observability_surfaces:
  - ReviewerModerationService.telemetry()
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - pnpm --dir front-end run test:reviewer-moderation
  - pnpm --dir front-end run build
drill_down_paths:
  - .gsd/milestones/M002/slices/S03/tasks/T01-SUMMARY.md
  - .gsd/milestones/M002/slices/S03/tasks/T02-SUMMARY.md
  - .gsd/milestones/M002/slices/S03/tasks/T03-SUMMARY.md
duration: ~5.5h
verification_result: passed
completed_at: 2026-03-18T15:37:37-04:00
---

# S03: Reviewer persistence to live moderation data

**Reviewer moderation and publication saves now persist through the live Supabase seam, show truthful blocked/partial/success write telemetry on case detail, and remain visible after reload.**

## What Happened

S03 completed the reviewer side of M002’s live-path truthfulness work by turning reviewer saves into a live-write-first contract instead of an optimistic or fallback-tolerant flow.

At the service/model seam, `reviewer-moderation.model.ts` and `reviewer-moderation.service.ts` were extended so reviewer telemetry now carries explicit live write status, write source, completed write phases, mixed read/write blocking phases, `lastAction`, and structured redacted operator diagnostics. `updateModerationStatus()` and `savePublicationCandidate()` now require a live Supabase write context, refuse silent demo/local fallback on the main reviewer path, write to `reviewer_moderation_records` and `publication_candidates`, perform readback checks, and then reload through the same live-read seam introduced in S02. That means persisted reviewer state is proven by fresh queue/detail composition, not by trusting component memory.

On the UI side, case detail was updated to render that richer telemetry directly in the existing observability card. Reviewers now get truthful copy for confirmed live writes, blocked writes with explicit no-fallback wording, partial persistence where a write succeeded but confirmation failed later, the failing phase, completed phases, last action, and structural/redacted diagnostics. The slice deliberately did not create a second save-status subsystem in the component; it kept the service telemetry authoritative and visible on the route.

The main proof work happened in the targeted reviewer gate. `reviewer-moderation.service.spec.ts` now covers successful live moderation writes, successful publication-candidate writes that preserve the row shape S04 will consume, missing-client or missing-config blocked writes, partial persistence/readback failure visibility, and post-write reload confirmation. `reviewer-workflow.spec.ts` complements that with routed proof that case detail renders live-write truth, blocked no-fallback copy, and persisted-after-reload reviewer state.

T01 and T02 initially ended with failing proof because the new service behavior exposed stale fixture/test assumptions rather than production regressions. The closeout pass in T03 corrected those proof seams: post-write fixture branches now switch back to dataset arrays once the service re-enters `readReviewerDatasetFromSupabase()`, routed assertions were tightened around the actual write-state observability block, and missing-Supabase readiness expectations were aligned to the current service contract. With that proof drift fixed, the slice closed green without broadening scope.

This slice delivers the persistence contract S04 and S05 depend on: reviewer moderation/publication changes now have a truthful live-write seam, a stable rerunnable gate, and reload-visible persisted state that can feed public publication reads and end-to-end loop proof.

## Verification

Verified with the slice plan’s required commands:

- `pnpm --dir front-end run test:reviewer-moderation`
- `pnpm --dir front-end run build`

What the passing reviewer gate now proves:
- live moderation writes persist through `reviewer_moderation_records`
- live publication-candidate writes persist through `publication_candidates`
- no silent demo/local fallback remains on the main reviewer save path
- blocked live writes surface explicit no-fallback telemetry with a failing phase
- partial persistence/readback failures remain inspectable rather than masquerading as success
- persisted moderation/publication state remains visible after fresh reload/revisit through the live-read seam
- reviewer-visible diagnostics stay structural/redacted

Observability was also confirmed through the intended proof surfaces:
- `ReviewerModerationService.telemetry()` carries the write-truth fields this slice added
- case detail renders the write-state observability surface directly from that telemetry
- service and routed specs assert the write-phase, source, fallback-disabled, and diagnostics contract

## New Requirements Surfaced

- none

## Deviations

- The slice did not need a `package.json` command change even though the plan listed it as a likely touch; the existing `test:reviewer-moderation` script was already the right fast gate, so closeout work stayed in proof alignment instead of command rewiring.
- One blocked-write routed proof was narrowed so it validates the blocked UI contract directly from routed telemetry state rather than combining blocked submission and revisit persistence into one brittle scenario.

## Known Limitations

- This slice proves reviewer persistence through service and routed verification, but it does not itself prove the public actor pages consume the saved `publication_candidates`; that remains S04.
- The milestone still lacks one assembled live intake → moderation → publication proof run; that remains S05.
- `pnpm --dir front-end run build` still emits pre-existing bundle/CSS budget warnings, but they are not reviewer-persistence regressions and the build passes.

## Follow-ups

- S04 should consume the persisted `publication_candidates` row shape exactly as preserved by the S03 save/readback contract and keep the same source/status truthfulness discipline on public actor list/detail pages.
- S05 should reuse `pnpm --dir front-end run test:reviewer-moderation` as part of the assembled end-to-end proof stack because it is now the authoritative fast gate for reviewer write truth and reload persistence.

## Files Created/Modified

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — extended reviewer telemetry/result types with live write status, write phases, blocking phase coverage, `lastAction`, and structured redacted diagnostics.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — refactored moderation/publication saves to live-only Supabase writes with readback + reload confirmation and explicit blocked/partial telemetry.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — added authoritative service proof for successful live writes, blocked writes, partial persistence, and reload-visible reviewer state.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — threaded reviewer write telemetry through save/reload flows and derived case-detail feedback from the service seam.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — rendered the reviewer write-state observability block with explicit no-fallback and phase-attributed copy.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — strengthened routed reviewer proof for live-write rendering, blocked write messaging, and persisted-after-reload behavior.
- `.gsd/KNOWLEDGE.md` — recorded the fixture-shape rule for reviewer post-write reload confirmation.

## Forward Intelligence

### What the next slice should know
- S03 made `publication_candidates` persistence reload-authoritative, so S04 should treat the saved publication row shape coming back through the reviewer live-read seam as the contract to consume rather than reshaping from component-local assumptions.
- The reviewer observability pattern is now intentionally end-to-end: service telemetry is the source of truth, and the route renders it directly. Reuse that pattern on public live reads instead of inventing separate status derivation.

### What's fragile
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` fixture sequencing is thin around post-write confirmation — write/readback calls use single-row responses, but the subsequent reload must switch back to dataset arrays or the live-read composition path breaks.
- Routed assertions around case-detail write-state rendering depend on the dedicated observability block, so future UI refactors should preserve explicit selectors/content for source, blocking phase, fallback-disabled messaging, and diagnostics.

### Authoritative diagnostics
- `pnpm --dir front-end run test:reviewer-moderation` — this is the named fast gate covering both the service persistence contract and the routed write-truth UI.
- `ReviewerModerationService.telemetry()` — this is the authoritative truth signal for reviewer write source/status, completed phases, blocking phase, last action, and redacted diagnostics.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — use this first when checking whether case detail still renders blocked/success reviewer write telemetry truthfully.

### What assumptions changed
- The original assumption was that successful writes could be trusted from direct save responses plus component state. What actually held up under proof was reload-confirmed persistence through the existing live-read seam.
- The original failing tests assumed write fixtures could keep returning row-shaped data after save confirmation. In practice, once the service re-enters `readReviewerDatasetFromSupabase()`, fixtures must return dataset arrays again because success is defined by reloaded reviewer state, not isolated write acknowledgements.
