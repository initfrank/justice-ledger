---
estimated_steps: 5
estimated_files: 8
---

# T02: Replace dashboard placeholders with reviewer queue and case detail routes

**Slice:** S03 — Reviewer moderation workflow
**Milestone:** M001

## Description

Turn the existing template dashboard into a real reviewer back office. This task should consume the moderation service from T01 and rewire `/dashboard` into a discoverable queue/detail workflow with explicit state labels, separate confidential sections, and publication-summary controls. Relevant installed skills: `test` (`C:/Users/fafv5/.gsd/agent/skills/test/SKILL.md`) for keeping component/spec hooks stable if small template-facing test IDs are needed.

## Steps

1. Replace the current placeholder child-route map in `dashboard-routing.ts` with reviewer-oriented routes, at minimum a moderation queue landing page and a case detail route keyed by report id or token lineage.
2. Update `dashboard-layout.component.html` and companion class state so the shell navigation/topbar uses reviewer/back-office labels instead of generic template analytics/settings copy, while keeping sign-out and auth-shell behavior intact.
3. Convert the current `home` page into the moderation queue page, rendering incoming cases from `ReviewerModerationService` with explicit status badges, actor/report summary fields, and a clear path into case detail.
4. Add a dedicated case-detail component that renders report-core fields separately from confidential contact and evidence sections, exposes reviewer-only moderation actions, and lets the moderator create or update a bounded publication-ready summary without surfacing banned detail classes.
5. Keep route protection unchanged: do not add alternative auth shortcuts, do not weaken `privateGuard`, and ensure components rely on routed authenticated access plus service state rather than inline auth hacks.

## Must-Haves

- [ ] `/dashboard` becomes a reviewer moderation experience rather than generic template content.
- [ ] Case detail visibly separates report-core, confidential contact, and evidence while exposing explicit moderation actions and publication-summary controls.

## Verification

- `pnpm --dir ./front-end build`
- Manual component sanity: the queue page renders at the dashboard landing route and case detail is reachable by router navigation without template placeholder sections remaining.

## Observability Impact

- Signals added/changed: visible queue empty/loading/error states, current status badges, selected-case action feedback, and publication-readiness indicators in the dashboard UI.
- How a future agent inspects this: run the app and inspect `/dashboard` queue/detail pages; use route navigation and visible section headings to confirm report-core versus confidential companion separation.
- Failure state exposed: broken routing, missing case composition, or action failures become visible as route-level empty/error states instead of silent placeholder pages.

## Inputs

- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — current child-route seam to replace.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` — existing sidebar/topbar placeholder content to convert into reviewer navigation.
- `front-end/src/app/features/dashboard/pages/home/home.component.*` — easiest landing page seam to repurpose as the moderation queue.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — T01 service that should supply queue/detail data and actions.
- S03 research recommendation: replace dashboard placeholders entirely instead of bolting moderation UI onto analytics/settings templates.

## Expected Output

- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — reviewer queue/detail route map.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` and `.ts` — reviewer-oriented shell navigation and labels.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts|html|css` — real moderation queue page.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts|html` — reviewer case detail with separated sections and moderation controls.
