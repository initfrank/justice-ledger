# S03: Reviewer moderation workflow

**Goal:** Ship an authenticated reviewer dashboard workflow that loads incoming intake reports plus their sensitive companion records as separate concerns, lets a moderator move cases through explicit review states, and prepares bounded publication candidates for later public actor pages.
**Demo:** A signed-in reviewer opens `/dashboard`, sees a moderation queue instead of template analytics content, opens a case detail view that separates report-core fields from confidential contact/evidence, changes status through explicit moderation states, and records a publication-ready actor summary without weakening the existing `/dashboard` auth gate.

## Must-Haves

- Authenticated reviewers can access a restricted moderation queue and case detail workflow under `/dashboard` without changing the existing anonymous redirect behavior.
- Reviewer case detail loads report-core fields separately from confidential contact and evidence companions, preserving the S02 storage boundary in both demo and configured modes.
- Moderators can apply explicit workflow states beyond binary publish/unpublish, including a single-reviewer approval path for publication readiness.
- The slice introduces a bounded publication-candidate shape that prepares S04 actor records without exposing banned sensitive details on reviewer summary surfaces.
- Slice proof covers the dashboard route workflow and keeps the canonical anonymous intake boundary proof green.

## Proof Level

- This slice proves: integration
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — proves reviewer case composition reads report-core plus companion records separately, persists moderation status transitions, and stores bounded publication candidate fields without flattening confidential data into the report core.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — proves authenticated dashboard routing renders the moderation queue/detail experience, exposes explicit status labels/actions, and keeps anonymous `/dashboard` access redirected to `/auth/sign-in`.
- `pnpm --dir ./front-end test:reviewer-moderation`
- `pnpm --dir ./front-end test:intake-flow`
- `pnpm --dir ./front-end build`
- Live runtime verification against `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200`: anonymous `/dashboard` redirects to `/auth/sign-in`; authenticated reviewer reaches the moderation queue; opening a case shows separate report / confidential contact / evidence sections; status changes and publication-ready summary changes are visible in UI state; no browser console errors or failed requests.

## Observability / Diagnostics

- Runtime signals: reviewer moderation service state for queue loading, selected case, moderation status, publication readiness, and last action result; explicit UI status badges for current review state.
- Inspection surfaces: `pnpm --dir ./front-end test:reviewer-moderation`, `pnpm --dir ./front-end test:intake-flow`, dashboard reviewer UI, and demo localStorage keys for reports, companions, and moderation records/publication candidates.
- Failure visibility: visible empty/error states on reviewer pages, failed status transition messaging, and persisted moderation timestamps/actor linkage in the moderation record path.
- Redaction constraints: confidential contact and evidence stay in companion storage/sections only; publication candidate records must exclude exact addresses, phone numbers, family details, reporter clues, and witness identity.

## Integration Closure

- Upstream surfaces consumed: `front-end/src/app/app.routes.ts`, `front-end/src/app/core/guards/auth.guard.ts`, `front-end/src/app/core/auth/data-access/auth.service.ts`, `front-end/src/app/intake/models/intake-report.model.ts`, `front-end/src/app/intake/data-access/intake.service.ts`, and S01/S02 demo storage constants and token lineage.
- New wiring introduced in this slice: dashboard child route replacement for reviewer queue/detail pages, reviewer moderation data-access service/composed models, moderation persistence path, and dashboard shell navigation/content rewired from template placeholders to moderation workflow entrypoints.
- What remains before the milestone is truly usable end-to-end: S04 must render approved publication candidates as bounded public actor pages, and S05 must exercise the full intake → moderation → public display path together.

## Tasks

- [x] **T01: Add reviewer moderation domain, persistence, and focused service proof** `est:1h`
  - Why: S03 needs a real moderation backbone before UI work so explicit statuses, publication readiness, and the S02 core-versus-companion boundary are enforced in one typed seam rather than improvised inside dashboard components.
  - Files: `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`, `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`, `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/package.json`
  - Do: Add reviewer-facing models for moderation statuses, composed reviewer case views, moderation records, and bounded publication candidates; implement a dashboard data-access service that reads intake report-core records plus confidential/evidence companion records separately in demo and configured modes, persists moderation decisions in a distinct moderation record path keyed by report/token lineage, and exposes queue/detail APIs plus action methods for status changes and publication-candidate updates; add a named `test:reviewer-moderation` command and a focused service spec that asserts core/companion separation, explicit state transitions, and bounded publication-candidate persistence with banned fields excluded.
  - Verify: `pnpm --dir ./front-end test:reviewer-moderation`
  - Done when: reviewers have a typed moderation service with passing focused tests, explicit statuses beyond `new`, and a separate moderation/publication record path that does not leak confidential companion data into the report core.
- [x] **T02: Replace dashboard placeholders with reviewer queue and case detail routes** `est:1h 30m`
  - Why: The current dashboard is fake template content, so S03 must convert `/dashboard` into an operational reviewer workflow the moderator can actually navigate and use.
  - Files: `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts`, `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html`, `front-end/src/app/features/dashboard/layout/dashboard-layout.component.ts`, `front-end/src/app/features/dashboard/pages/home/home.component.ts`, `front-end/src/app/features/dashboard/pages/home/home.component.html`, `front-end/src/app/features/dashboard/pages/home/home.component.css`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
  - Do: Rework the dashboard child routes into reviewer-oriented navigation with at minimum a moderation queue page and a case detail page; replace generic English analytics/settings/home copy with reviewer back-office labels and Spanish-first operational text; bind the queue/detail pages to the new reviewer moderation service so the queue lists incoming cases with explicit status badges and the detail view renders report-core, confidential contact, and evidence as separate sections plus bounded publication-summary editing/action controls; keep `privateGuard` as the only route access boundary and do not weaken auth checks inside components.
  - Verify: `pnpm --dir ./front-end build`
  - Done when: a signed-in reviewer landing on `/dashboard` reaches a moderation queue, can navigate to case detail, and the UI no longer shows placeholder analytics/settings content.
- [x] **T03: Prove the authenticated reviewer workflow and preserve route boundaries** `est:1h`
  - Why: This slice is only done when the real route workflow is exercised with durable assertions that protect both the dashboard auth boundary and the new moderation behaviors from regression.
  - Files: `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/dashboard/pages/home/home.component.ts`, `front-end/package.json`
  - Do: Add a RouterTestingHarness-based reviewer workflow spec that stubs authenticated and anonymous sessions, proves anonymous `/dashboard` still redirects to `/auth/sign-in`, proves authenticated reviewers can load the queue and open case detail, and asserts visible explicit status labels, separate confidential/evidence rendering, and moderation action updates in the routed UI; if needed, add small accessibility/test hooks to the queue/detail components to keep assertions stable; wire the spec into the named `test:reviewer-moderation` command or an adjacent named dashboard proof command, then rerun `test:intake-flow` as the regression guard for the public/restricted boundary.
  - Verify: `pnpm --dir ./front-end test:reviewer-moderation && pnpm --dir ./front-end test:intake-flow`
  - Done when: route-level proof covers both authenticated moderation flow and anonymous dashboard redirect, and the existing intake route proof still passes unchanged.
- [x] **T04: Run live reviewer-flow verification and capture slice closeout wiring** `est:45m`
  - Why: S03 crosses real runtime boundaries and prepares S04 handoff data, so the final task must confirm the assembled dashboard behavior in the running app and update slice metadata to reflect the real completion proof.
  - Files: `.gsd/milestones/M001/slices/S03/S03-SUMMARY.md`, `.gsd/milestones/M001/M001-ROADMAP.md`, `.gsd/REQUIREMENTS.md`
  - Do: Start the Angular app, perform live browser verification for anonymous redirect, authenticated reviewer queue/detail behavior, explicit status changes, and visible publication-ready summary updates with no console/network failures, then write the slice summary capturing verification evidence, requirements advanced/validated, forward intelligence, and key files; update the roadmap to mark S03 complete and update requirement statuses/validation notes for the requirements this slice proves.
  - Verify: live browser walkthrough plus `pnpm --dir ./front-end build`
  - Done when: S03 has a recorded summary with concrete runtime proof, the roadmap reflects slice completion, and requirement records document the moderation workflow evidence.

## Files Likely Touched

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts`
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.ts`
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html`
- `front-end/src/app/features/dashboard/pages/home/home.component.ts`
- `front-end/src/app/features/dashboard/pages/home/home.component.html`
- `front-end/src/app/features/dashboard/pages/home/home.component.css`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `front-end/package.json`
- `.gsd/milestones/M001/slices/S03/S03-SUMMARY.md`
- `.gsd/milestones/M001/M001-ROADMAP.md`
- `.gsd/REQUIREMENTS.md`
