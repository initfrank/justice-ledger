---
id: S02
parent: M002
milestone: M002
provides:
  - Reviewer queue/detail now read through a Supabase-only live-read seam with explicit blocking-phase telemetry, reviewer-visible source truth, and no silent demo/local fallback on the main reviewer path.
requires:
  - slice: S01
    provides: Truthful live Supabase readiness/failure signaling and the reusable fallback-disabled telemetry pattern for production-path reads and writes.
affects:
  - S03
  - S05
key_files:
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts
  - front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts
  - front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts
  - front-end/src/app/features/dashboard/pages/home/home.component.ts
  - front-end/src/app/features/dashboard/pages/home/home.component.html
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - front-end/package.json
key_decisions:
  - Reviewer queue and case-detail reads now treat Supabase as the only authoritative main-path source and surface blocked dependency phases instead of silently serving demo/local data.
  - Reviewer routes render service telemetry directly, including blocked-live-read state on error branches, rather than hiding truth behind generic loading/error copy.
  - The existing `test:reviewer-moderation` script remains the authoritative fast gate for S02 and closes the slice together with the full Angular build.
patterns_established:
  - Reuse the S01 truthfulness seam for reviewer reads by carrying `source`, `liveReadStatus`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, and redacted operator diagnostics through service telemetry and UI observability cards.
  - Even when reviewer pages fail before content loads, keep rendering a structural observability card so blocked live reads remain truthful without exposing confidential contact content.
  - Close live-truthfulness slices by rerunning the named fast gate plus the slice build exactly as written, so downstream slices inherit a stable proof surface.
observability_surfaces:
  - `ReviewerModerationService.telemetry()`
  - dashboard home/detail observability cards
  - `pnpm --dir front-end run test:reviewer-moderation`
  - `pnpm --dir front-end run build`
drill_down_paths:
  - .gsd/milestones/M002/slices/S02/tasks/T01-SUMMARY.md
  - .gsd/milestones/M002/slices/S02/tasks/T02-SUMMARY.md
  - .gsd/milestones/M002/slices/S02/tasks/T03-SUMMARY.md
duration: ~2.25h verification + closeout
verification_result: passed
completed_at: 2026-03-18T15:07:28-04:00
---

# S02: Reviewer live-read surface

**Reviewer queue and case detail now truthfully read through the live Supabase reviewer seam, show explicit blocked-live-read state when dependencies fail, and no longer imply demo/local success on the main reviewer path.**

## What Happened

S02 turned the reviewer read path into the M002-style truthfulness surface rather than a mixed live/demo experience.

First, the reviewer data contract was hardened at the service/model seam. `ReviewerModerationService` now reads the queue and case detail through an explicit Supabase-only live-read pipeline spanning `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates`. Instead of silently falling back to demo/local storage when the live path is expected, the service now marks the read as blocked, attributes the exact failing phase, preserves the list of completed phases, and emits structural operator diagnostics. The model contract was expanded so downstream consumers can distinguish live success from blocked live-read states without reverse-engineering service errors.

Second, the dashboard home and case-detail routes were updated to render that telemetry directly. Both routes now expose live source, fallback-disabled state, completed phases, blocking phase, and redacted diagnostic context in explicit observability cards. Success states visibly confirm the reviewer surface is reading from Supabase. Failure states explicitly say the live read is blocked and that no demo/local fallback was shown. The detail route also keeps its observability card visible even when the case never loads, which preserves truthfulness on the error branch instead of collapsing into a generic route failure.

Third, the slice verification surface was tightened and closed. The existing `test:reviewer-moderation` command already matched the slice boundary, so it was kept as the fast gate and scoped to the reviewer service and routed workflow specs. Those specs now prove both live-read success and dependency-specific blocked states, including no-fallback wording and redacted diagnostics that do not leak confidential-contact data. The slice closed by rerunning that gate and the full Angular build successfully.

Net effect: S02 delivers the reviewer read seam that S03 and S05 need. Downstream work can now assume reviewer queue/detail surfaces expose whether live Supabase reads actually succeeded, where they failed if blocked, and that the main reviewer loop no longer gets false confidence from silent demo/local fallback.

## Verification

- `pnpm --dir front-end run test:reviewer-moderation` — passed on final closeout; covers reviewer service truthfulness plus routed `/dashboard` and `/dashboard/cases/:caseToken` visibility.
- `pnpm --dir front-end run build` — passed on final closeout.
- Service proof now covers:
  - successful live Supabase reviewer reads
  - missing-config / missing-client blocked reads with fallback disabled
  - dependency-attributed blocked reads across reviewer read phases
  - structural/redacted operator diagnostics
- Routed proof now covers:
  - visible live-source indicators on queue and case detail
  - explicit blocked-live-read UI on both routes
  - no implied demo/local fallback on failure branches
  - absence of confidential contact details in blocked-read messaging
- Runtime observability surfaces confirmed present in:
  - `ReviewerModerationService.telemetry()`
  - dashboard home/detail observability cards

## New Requirements Surfaced

- None.

## Deviations

- The slice plan did not originally call for plan-file observability patches, but task execution added those required metadata updates before implementation/closeout.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` needed telemetry-shape updates during T01 even before T02 route assertions, because the named reviewer gate already depended on that mock contract.

## Known Limitations

- This slice proves reviewer live reads and failure visibility through tests/build, not a live credentialed reviewer session against the running app.
- `loadCase()` still reports a token-not-found result as a blocked read at the final phase; this is truthful enough for S02, but S03 may want a cleaner distinction between “case absent after successful reads” and “dependency failure.”
- Build output still includes warning-level bundle/style budget noise outside reviewer-slice scope; the build passes and no reviewer code change was made for those warnings.
- Reviewer writes are still deferred to S03; S02 only proves truthful reads and read-failure visibility.

## Follow-ups

- S03 should reuse the same telemetry vocabulary (`source`, `fallbackDisabled`, `completedPhases`, `blockingPhase`, redacted operator diagnostics) for moderation and publication-candidate writes so reviewer read/write truth stays consistent.
- S03 should decide whether missing case tokens deserve a distinct post-read status separate from dependency-blocked states before layering persistence flows onto case detail.
- S05 can use `test:reviewer-moderation` as the stable fast regression gate for the reviewer portion of the end-to-end proof stack.

## Files Created/Modified

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — expanded reviewer telemetry and live-read phase/status contracts.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — made reviewer queue/detail reads Supabase-only on the main path with explicit dependency attribution and blocked-live-read telemetry.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — added authoritative service proof for live success, missing-config failure, dependency-blocked failure, and redacted diagnostics.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — threaded reviewer telemetry into queue-page computed state.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — added queue observability cards and explicit blocked-live-read copy.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — threaded reviewer telemetry into success and error rendering for case detail.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — added detail observability cards, including a blocked-live-read card in the error branch.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — tightened routed assertions for live-source truth, blocked-live-read visibility, no-fallback wording, and redacted diagnostics.
- `front-end/package.json` — preserved `test:reviewer-moderation` as the named reviewer fast gate covering both slice proof files.

## Forward Intelligence

### What the next slice should know
- The reviewer surface now assumes Supabase is authoritative on the main path. If S03 introduces any write fallback or optimistic UI that masks live write failure, it will break the truthfulness contract this slice established.
- The runtime truth signal already exists end-to-end from service to UI. Reuse it instead of inventing new ad hoc write-state copy.
- `intake_report_companions` is a required reviewer dependency, so failures there are now first-class reviewer blocking states, not incidental data gaps.

### What's fragile
- `loadCase()` missing-token handling — it is currently modeled as a blocked final-phase read, which may blur “not found” versus “dependency failed” if S03 starts layering write reload logic onto the same flow.
- Routed reviewer specs are now tightly coupled to visible observability copy — that is good for truthfulness, but any wording or structural changes should be intentional and accompanied by updated assertions.

### Authoritative diagnostics
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — best contract-level source for expected reviewer telemetry and dependency attribution.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — best UI-level source for what the reviewer must visibly see on success and blocked-live-read paths.
- `ReviewerModerationService.telemetry()` — authoritative runtime signal because both queue/detail UI and tests now depend on it directly.

### What assumptions changed
- Original assumption: reviewer pages could still be considered usable if they degraded to demo/local data while live Supabase was unavailable.
- What actually happened: the slice made that behavior explicitly unacceptable on the main reviewer loop; blocked live reads must stay visibly blocked, attributed, and fallback-disabled.
