---
id: T02
parent: S02
milestone: M002
provides:
  - Reviewer queue and case-detail pages now visibly expose live Supabase source truth, fallback-disabled state, blocking phase, completed phases, and redacted failure diagnostics.
key_files:
  - front-end/src/app/features/dashboard/pages/home/home.component.ts
  - front-end/src/app/features/dashboard/pages/home/home.component.html
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
  - .gsd/milestones/M002/slices/S02/S02-PLAN.md
key_decisions:
  - The dashboard queue and case-detail routes should render service telemetry directly, including blocked-live-read state on error branches, instead of re-deriving or hiding live-read truth behind generic load errors.
patterns_established:
  - When reviewer pages fail before content loads, still render an observability card that carries source, fallback-disabled, blocking-phase, completed-phase, and redacted diagnostic state so the UI remains truthful even without a loaded case.
observability_surfaces:
  - Dashboard home/detail observability cards and front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
duration: ~50m
verification_result: passed
completed_at: 2026-03-18T13:00:00-04:00
blocker_discovered: false
---

# T02: Surface reviewer live-read truth on dashboard queue and case detail

**Surfaced reviewer live-read truth on the dashboard queue and case detail, including explicit blocked-live-read UI with redacted diagnostics and routed regression coverage.**

## What Happened

I updated `front-end/src/app/features/dashboard/pages/home/home.component.ts` so the queue page consumes the T01 reviewer telemetry contract directly and computes reviewer-visible source, fallback-disabled, blocking-phase, completed-phase, and structural diagnostic summaries without re-deriving live-read state from local heuristics.

Then I revised `front-end/src/app/features/dashboard/pages/home/home.component.html` to show an explicit live-read state card for the reviewer queue. On success it now states that the queue was read from Supabase with demo/local fallback disabled. On failure it now states that the live read is blocked, names the blocking phase, preserves the completed phases trail, and keeps operator diagnostics structural rather than exposing confidential contact content.

Next I applied the same telemetry-first pattern to `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` and `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`. The case-detail route now shows truthful source/fallback/blocking information both when a case loads successfully and when the route is blocked before any case data can render. The detail error path specifically gained its own observability card so a blocked live read still exposes the failing dependency phase instead of collapsing into a generic error message.

After that I refreshed `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` so routed tests assert the visible live-source indicators on `/dashboard` and `/dashboard/cases/:caseToken`, plus explicit blocked-live-read messaging, blocking phases, no-fallback wording, and redacted diagnostics on both routes. The failure-path spec also verifies that sensitive contact details are absent from blocked-live-read UI output.

The first reviewer gate run failed because the detail error branch did not yet render `blockingPhase` in the visible UI. I treated that as a focused hypothesis, added the missing observability card only to the detail error branch, and reran the same gate. The rerun passed.

## Verification

I ran the slice-owned reviewer verification gate:
- `pnpm --dir front-end run test:reviewer-moderation`

That gate now passes with both the reviewer service spec and routed workflow spec. The routed assertions confirm:
- `/dashboard` visibly shows successful live Supabase sourcing and fallback-disabled state.
- `/dashboard/cases/:caseToken` visibly shows the same truthful live-read state on success.
- Both routes show explicit blocked-live-read failure messaging with blocking phase and no implied demo/local fallback.
- Failure diagnostics remain redacted/structural and do not reveal confidential-contact details.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end run test:reviewer-moderation` | 1 | ❌ fail | ~6s |
| 2 | `pnpm --dir front-end run test:reviewer-moderation` | 0 | ✅ pass | ~5s |

## Diagnostics

Future agents can inspect this task’s reviewer truthfulness surface through:
- `front-end/src/app/features/dashboard/pages/home/home.component.html` for the queue live-read state card and blocked-live-read copy.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` for the detail success/failure observability cards, including the blocked error-path card.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` for routed assertions covering visible source, fallback-disabled state, blocking phase, and redacted diagnostics on both reviewer routes.
- `pnpm --dir front-end run test:reviewer-moderation` as the fast regression gate for both service and routed reviewer truthfulness.

## Deviations

- None.

## Known Issues

- Slice-level `pnpm --dir front-end run build` verification is still deferred to T03, so this task only proves the reviewer gate and not the full slice build closure.

## Files Created/Modified

- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — wired queue-page computed state to the richer reviewer telemetry contract and added formatter helpers for visible live-read truth indicators.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — added reviewer queue observability cards for source, fallback-disabled, blocking phase, completed phases, and redacted blocked-live-read messaging.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — threaded reviewer telemetry into detail-page computed state for both success and blocked-live-read rendering.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — added truthful live-read observability on the case-detail route, including a dedicated blocked-live-read card in the detail error branch.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — tightened routed reviewer assertions for live-source indicators, blocked-live-read failure visibility, fallback-disabled wording, and redacted diagnostics on both reviewer routes.
- `.gsd/milestones/M002/slices/S02/S02-PLAN.md` — marked T02 complete.
