# M001/S03 — Research

**Date:** 2026-03-17

## Summary

S03 is targeted, not exploratory: the app already has the two major seams this slice needs, but they are disconnected. Anonymous intake data already lands in a stable split model via `IntakeService` (`intake_reports` / `justice-ledger.intake-reports` plus companion records in `intake_report_confidential_contacts`, `intake_report_evidence` / `justice-ledger.intake-report-companions`), and restricted auth already gates `/dashboard` through `privateGuard` + `AuthService`. What is missing is the reviewer workflow itself: a dashboard route tree and pages still showing template analytics/settings placeholders, with no moderation state model, no report list/detail retrieval, and no publication-prep actions.

The highest-value recommendation is to keep S03 narrow and build on the existing boundaries rather than inventing a second moderation backend. Treat reviewer moderation as a dashboard-facing read/write layer over the S01/S02 intake record chain: report core stays the public/moderation candidate surface, confidential contact and evidence stay separate reviewer-only companions, and moderation state becomes a new explicit domain model owned by dashboard features. This directly serves active requirements R006, R007, and R014, while preparing the data shape S04 will need for R008/R009/R010 without collapsing sensitive fields into public-ready records.

The existing Angular patterns are straightforward: lazy route trees in `app.routes.ts` and `features/dashboard/data-access/dashboard-routing.ts`, standalone components, `signal()` state, and route-level proof with `RouterTestingHarness`. The planner should scope work around those same seams and keep `test:intake-flow` green, because S01/S02 already established it as the authoritative proof that public intake and dashboard auth boundaries still hold.

## Recommendation

Build S03 as a dashboard-native moderation slice with three layers, in this order:

1. **Moderation domain + data-access first**: add typed reviewer-facing models and a service that can load report core records plus companion records separately, expose explicit moderation statuses, and persist reviewer decisions in configured and demo modes.
2. **Dashboard route replacement second**: replace the current template `home/analytics/settings` dashboard experience with reviewer-oriented routes/pages (queue, case detail, moderation actions) instead of bolting moderation UI onto the generic home page.
3. **Route/integration proof third**: add a dedicated reviewer workflow spec that proves auth-gated dashboard access plus visible moderation actions/status distinctions, while leaving `test:intake-flow` as the anonymous-boundary regression proof.

Why this approach: S02’s forward intelligence is explicit that reviewer work must consume report-core and companion data as separate concerns. The current dashboard is disposable template UI, so replacing its route tree is cheaper and safer than trying to preserve meaningless analytics/settings placeholders. Also, moderation state distinctions are central to R007/R014; if the slice starts with UI only, it will likely drift into binary publish/unpublish behavior that S04 then has to undo.

## Implementation Landscape

### Key Files

- `front-end/src/app/app.routes.ts` — top-level route split already established: public `/intake`, auth shell under `/auth`, and auth-gated `/dashboard`. S03 should preserve this boundary unchanged.
- `front-end/src/app/core/guards/auth.guard.ts` — authoritative reviewer/admin auth boundary. `privateGuard` redirects anonymous visitors to `/auth/sign-in`; S03 should rely on it, not recreate access checks inside components.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — restricted auth seam. `session()` already supports guard checks even when Supabase is unconfigured; sign-in currently routes to `/dashboard`.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — current dashboard child routes are still template placeholders (`home`, `analytics`, `settings`). This is the natural place to redefine the reviewer route map.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.ts` — dashboard shell with sidebar collapse and sign-out behavior. Good seam for reviewer navigation state only; no domain logic here.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` — sidebar/topbar labels are all generic English template copy (`Dashboard`, `Home`, `Analytics`, `Settings`, `Welcome back!`). Needs conversion to a reviewer back office shell with Spanish-first labels and moderation-oriented nav.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — currently empty component class; easy to repurpose or replace as the moderation queue page.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — pure placeholder stats/activity template with fake data. No business logic; safest file to replace first.
- `front-end/src/app/features/dashboard/pages/analytics/analytics.component.html` — disposable template content. If retained at all, it should become a moderation insights/status glossary view, but not a priority for first proof.
- `front-end/src/app/features/dashboard/pages/settings/settings.component.html` — generic account/settings template in English. Not useful for S03 proof except possibly as a later operator profile/settings page.
- `front-end/src/app/intake/models/intake-report.model.ts` — authoritative intake data contract. S03 should extend from this shape rather than fork it.
- `front-end/src/app/intake/data-access/intake.service.ts` — authoritative intake persistence boundary. Important because it documents the current demo and Supabase storage shapes S03 must read from without leaking companions into core records.
- `front-end/src/app/intake/intake-flow.spec.ts` — canonical proof that `/intake` remains public and `/dashboard` remains auth-gated. Keep this passing as a regression guard while S03 rewires dashboard internals.
- `front-end/package.json` — currently only has `test:intake-service` and `test:intake-flow`; S03 should add one named dashboard/moderation proof command rather than relying on ad hoc `ng test --include ...` invocations.

### Build Order

1. **Define the moderation model and retrieval seam first**
   - Add reviewer-facing interfaces for moderation states and case composition.
   - Explicitly model a combined reviewer case view as: report core + confidential companion(s) + moderation metadata/publication readiness.
   - This unblocks both UI and tests while preserving D010’s separation boundary.

2. **Implement a dashboard data-access service before touching UI heavily**
   - It should be able to read demo-mode records from the two localStorage keys and, when Supabase is configured, map the existing intake tables into the same reviewer-case shape.
   - If moderation writes are added in S03, keep them in a separate record path/model rather than mutating intake companions into public-ready state.

3. **Replace dashboard routing and placeholder pages with reviewer workflow pages**
   - Minimum useful route shape is a moderation queue/list page plus a case detail/action page.
   - The current `home` page is the best first replacement because it is empty logic + fake content.
   - Update the shell navigation at the same time so the workflow is discoverable and Spanish-first.

4. **Add explicit status-change/publication-prep interactions**
   - R014 requires more than “published/unpublished”. The UI and model should present distinct stages such as new intake, under review, corroboration needed, ready for publication, published, and removed/withheld.
   - Single-moderator approval (D006) should appear as an explicit action/state transition, not an implied side effect.

5. **Finish with slice-native verification**
   - Add a dedicated dashboard/moderation spec using `RouterTestingHarness` and service doubles or demo-mode fixtures.
   - Then rerun the existing intake proofs to confirm dashboard changes did not break public/restricted boundaries.

### Verification Approach

- `pnpm --dir ./front-end test:intake-flow`
  - must stay green; proves `/intake` is still public and `/dashboard` still redirects anonymous users to `/auth/sign-in`.
- Add a named command in `front-end/package.json` for S03, likely a focused dashboard/moderation route spec.
  - recommended target: auth-gated reviewer queue loads for authenticated session stubs
  - recommended assertions: visible case list, explicit status labels, separate rendering of confidential/evidence sections, and moderation actions that update visible state
- `pnpm --dir ./front-end build`
  - confirms dashboard route rewiring, lazy imports, and standalone component composition still compile.
- Live browser verification after `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200`
  - anonymous `/dashboard` still redirects to `/auth/sign-in`
  - authenticated reviewer flow can open dashboard reviewer pages
  - case detail shows report core separately from confidential contact/evidence
  - moderation UI exposes explicit review states rather than binary publish/unpublish copy

## Constraints

- S01/S02 established `test:intake-flow` as the authoritative public/restricted boundary proof; S03 should not replace it with a new overlapping route test.
- `AuthService.session()` is the only current guard dependency. In placeholder-credential environments it resolves null session safely, so reviewer-route tests will likely need auth-service stubs rather than real sign-in.
- The dashboard area is still mostly English template content, while milestone decisions require Spanish-first public/reporter-facing surfaces; reviewer UI can be more operational, but mixed generic template copy should be removed to keep the product coherent.
- `IntakeService` only persists intake core + companions today. There is no existing moderation persistence model, so S03 needs to introduce one deliberately instead of overloading `status: 'new'` on intake core as the full workflow.

## Common Pitfalls

- **Collapsing sensitive companions into the report core** — S02 explicitly established separate companion storage and warned S03 to consume them as separate concerns. Reviewer detail views should load and render them distinctly.
- **Treating moderation as just a dashboard reskin** — the current dashboard pages are fake template content. Re-skinning without a real moderation data model will leave R007/R014 unmet.
- **Using only a binary case state** — intake core currently hardcodes `status: 'new'`; that is a seed value, not a full moderation workflow. S03 must define richer statuses before building reviewer actions.
- **Breaking the auth boundary while testing dashboard work** — keep `privateGuard` authoritative and use auth stubs in route specs rather than weakening routes for local convenience.

## Open Risks

- Supabase table support for moderation records is not present in the current code seam, so executor work may need a demo-mode-first moderation store unless backend schema already exists outside the loaded files.
- The exact actor aggregation model for “approve a bounded public actor record” is a handoff seam with S04; S03 should prepare a publication candidate shape without overcommitting to final public-page structure.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Angular routing/components/forms | `analogjs/angular-skills@angular-routing`, `analogjs/angular-skills@angular-component`, `analogjs/angular-skills@angular-forms` | none found locally; available via `npx skills add ...` |
| Supabase/Postgres modeling | `supabase/agent-skills@supabase-postgres-best-practices` | none found locally; available via `npx skills add ...` |
