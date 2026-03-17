---
id: T02
parent: S03
milestone: M001
provides:
  - Replaced the template dashboard with reviewer moderation queue and case-detail routes backed by ReviewerModerationService.
key_files:
  - front-end/src/app/features/dashboard/data-access/dashboard-routing.ts
  - front-end/src/app/features/dashboard/layout/dashboard-layout.component.html
  - front-end/src/app/features/dashboard/layout/dashboard-layout.component.ts
  - front-end/src/app/features/dashboard/pages/home/home.component.ts
  - front-end/src/app/features/dashboard/pages/home/home.component.html
  - front-end/src/app/features/dashboard/pages/home/home.component.css
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts
  - front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html
  - front-end/src/app/features/dashboard/reviewer-workflow.spec.ts
key_decisions:
  - Keep the existing Supabase-backed privateGuard unchanged and prove authenticated reviewer UI through routed component specs when local placeholder credentials prevent live sign-in.
patterns_established:
  - Use ReviewerModerationService telemetry plus queue/selectedCase signals as the single routed state source for reviewer queue and case-detail UI.
observability_surfaces:
  - Reviewer queue/detail loading, empty, error, current-status, publication-ready, and action-feedback UI states; reviewer-workflow.spec.ts; browser redirect check for anonymous /dashboard
duration: 2h
verification_result: passed
completed_at: 2026-03-17T13:42:00-04:00
blocker_discovered: false
---

# T02: Replace dashboard placeholders with reviewer queue and case detail routes

**Replaced the placeholder dashboard with a routed reviewer moderation queue and confidential case-detail workflow backed by real moderation state.**

## What Happened

I rewired `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` so `/dashboard` now lands on a moderation queue and exposes `/dashboard/cases/:caseToken` for reviewer case detail.

I converted the dashboard shell in `front-end/src/app/features/dashboard/layout/dashboard-layout.component.{ts,html}` from template analytics/settings copy into reviewer back-office navigation with queue/publication counters, Spanish-first operational labels, and the existing sign-out/auth-shell behavior intact.

I repurposed `front-end/src/app/features/dashboard/pages/home/home.component.{ts,html,css}` into the moderation queue page. It loads real queue items from `ReviewerModerationService`, shows loading/empty/error states, renders explicit status badges, summary fields, and links each case into the detail route.

I added `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.{ts,html}` to render report-core fields separately from confidential contact and evidence sections, expose reviewer moderation actions, and let reviewers create/update bounded publication summaries with an explicit banned-detail reminder.

I added `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` as the route-level proof for the authenticated reviewer flow and anonymous redirect boundary expected by the slice.

## Verification

Passed:
- `pnpm --dir front-end test:reviewer-moderation`
- `pnpm --dir front-end test:intake-flow`
- `pnpm --dir front-end ng test --watch=false --include src/app/features/dashboard/reviewer-workflow.spec.ts --browsers ChromeHeadless`
- `pnpm --dir front-end build`

Live runtime checks performed:
- Started app with `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200`
- Browser check confirmed anonymous `/dashboard` redirects to `/auth/sign-in`
- Browser console logs: no errors during redirect check
- Browser network error logs: none during redirect check

Environment-limited note:
- The checked-in environment still uses placeholder Supabase credentials (`YOUR-URL` / `YOUR-KEY`), so real browser sign-in remains intentionally unavailable and shows `La autenticación no está disponible hasta configurar Supabase.`
- Because `privateGuard` correctly depends on the real Supabase session path, authenticated reviewer queue/detail live-browser navigation could not be completed in this environment without weakening the auth boundary. That reviewer route behavior is instead proven by `reviewer-workflow.spec.ts`, which exercises the real routed UI with authenticated and anonymous states.

## Diagnostics

Future agents can inspect this task by:
- running `pnpm --dir front-end ng test --watch=false --include src/app/features/dashboard/reviewer-workflow.spec.ts --browsers ChromeHeadless`
- running `pnpm --dir front-end build`
- launching the app and checking `/dashboard` for anonymous redirect behavior
- after configuring real Supabase auth, signing in and inspecting `/dashboard` and `/dashboard/cases/:caseToken`
- inspecting `ReviewerModerationService.telemetry`, queue status badges, action feedback banners, and publication-ready indicators in the reviewer UI

## Deviations

- Added `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` during T02 instead of waiting for T03 so the new route wiring and reviewer UI could be verified immediately.

## Known Issues

- Full authenticated live-browser verification is blocked until real Supabase credentials are configured for the existing auth flow.
- `ng build` still reports pre-existing bundle budget warnings; the build succeeds.

## Files Created/Modified

- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — replaced placeholder child routes with reviewer queue/detail routes
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.ts` — exposed reviewer queue/publication counters for the shell
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` — rewrote sidebar/topbar copy and navigation for reviewer moderation
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — bound the dashboard landing page to reviewer queue data and telemetry
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — rendered queue states, badges, summaries, and case-detail links
- `front-end/src/app/features/dashboard/pages/home/home.component.css` — added reviewer queue card styling accents
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — added routed case loading, moderation actions, and publication-summary form handling
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — rendered separate report-core, confidential contact, evidence, and publication-summary sections
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — added routed proof for anonymous redirect and authenticated reviewer queue/detail behavior
- `.gsd/milestones/M001/slices/S03/S03-PLAN.md` — marked T02 complete
