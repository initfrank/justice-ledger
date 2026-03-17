# M001/S04 — Research

**Date:** 2026-03-17

## Summary

S04 should be treated as a targeted frontend-and-contract slice, not a new data-model slice. S03 already created the canonical handoff for public publication in `PublicationCandidateRecord` plus explicit moderation states in `ReviewerModerationRecord`. What is still missing is the public-facing read model, routes, and rendering that turn those approved publication candidates into bounded actor pages without ever touching raw intake or confidential companion storage.

The strongest implementation path is to introduce a dedicated public-record feature that reads only `publication_candidates` plus status metadata, derives actor-level rollups from one or more approved candidate rows, and exposes a Spanish-first public route outside `/dashboard`. Keep the S03 confidentiality boundary intact: public pages must not read `intake_reports`, `intake_report_companions`, or the reviewer case view directly. The current codebase has no public actor route or component yet, so this slice is mostly additive, with one small route integration point in `front-end/src/app/app.routes.ts`.

## Recommendation

Build S04 around a dedicated public actor records service and public route tree. Use `PublicationCandidateRecord` as the only source for actor name, city/region, accusation summary/rollup items, and visible status labels. Derive actor pages by grouping approved publication candidates with the same normalized actor identity, then map each candidate into a bounded accusation item for display.

This approach is safer than reusing reviewer case views because the reviewer model intentionally contains confidential companions and raw intake narrative. It also matches the S03 forward intelligence: consume `PublicationCandidateRecord` as the canonical bounded handoff and preserve explicit moderation labels instead of collapsing certainty into a binary published/unpublished badge.

## Implementation Landscape

### Key Files

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — Defines the core public handoff already available from S03: `PublicationCandidateRecord`, `PublicationCandidateDraft`, moderation statuses, and status labels. This is the contract S04 should consume rather than raw intake records.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — Current persistence seam for publication candidates. Reads/writes `publication_candidates` in Supabase and `justice-ledger.publication-candidates` in demo mode. Also keeps moderation status in sync with publication state. Natural place to study storage shape, but public UI should likely get its own read-focused service instead of coupling to reviewer-only telemetry/state.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — Already proves publication candidates are stored separately and exclude banned fields like phone, address, family details, reporter clues, witness identity, confidential contact blobs, and evidence blobs. This is the strongest existing redaction proof and should be extended or mirrored for public read behavior.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — Reviewer authoring surface for bounded publication draft fields: `actorDisplayName`, `actorRole`, `incidentSummary`, `cityRegion`, and `tags`. Useful for confirming what the public page can safely display.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — Reviewer UI includes the explicit banned-detail reminder in Spanish. S04 public UI should preserve the same bounded field assumptions, but on a read-only public surface.
- `front-end/src/app/app.routes.ts` — Currently only exposes `intake`, `auth`, and guarded `dashboard`. S04 needs a new public route here, likely something like `/actores` and/or `/actores/:slug`, without auth guards.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — Confirms reviewer routing is isolated under `/dashboard`; public actor pages should be a sibling route tree, not nested under reviewer routes.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — Routed UI test for reviewer flow. Also documents a known failure: the detail-action test incorrectly assumes `RouterTestingHarness.navigateByUrl()` returns the case-detail component with direct `moderationForm` access. This should not block S04, but planners should avoid depending on this suite being fully green until repaired.
- `front-end/src/app/intake/models/intake-report.model.ts` — Shows the sensitive fields that must stay out of public pages: confidential contact and evidence companions are separate from report core. Public pages should never import these types unless asserting absence/exclusion.
- `front-end/package.json` — Verification entry points available now: `build`, `test:intake-flow`, and `test:reviewer-moderation`. S04 likely needs a new public-record-focused test entry or an extension of the existing reviewer suite plus a dedicated spec.

### Build Order

1. **Define the public read model first** — create actor-level types and mapping rules from `PublicationCandidateRecord` to public cards/pages. This locks the bounded surface for R008/R009/R010/R011 before any UI work.
2. **Build the public data-access service next** — read publication candidates from Supabase/demo storage, filter to public-visible statuses (`ready-for-publication`/`published` depending on product choice), normalize actor identity, and group multiple candidate rows into one actor record with accusation rollups. This unblocks both list and detail pages.
3. **Add public routes and pages** — wire unauthenticated routes in `app.routes.ts`, then implement Spanish-first public pages/components that show actor name, municipality/city, accusation summaries/rollups, and explicit status labels.
4. **Prove redaction and rollups in tests** — add specs that assert public pages/services never expose confidential contact, evidence, raw narrative, phone, exact address, family details, or witness/reporter clues, and that multiple publication candidates for one actor aggregate correctly.
5. **Only then do live browser verification** — once the public route is wired, verify it alongside existing reviewer drafting behavior.

### Verification Approach

- Automated:
  - `pnpm --dir front-end build`
  - `pnpm --dir front-end test:intake-flow`
  - `pnpm --dir front-end test:reviewer-moderation` (expected pre-existing routed detail failure unless repaired during this slice)
  - Add a new S04-focused spec covering the public actor service and/or routed public actor page; likely new package script needed for targeted execution.
- Assertions to add:
  - Public read model is derived from `PublicationCandidateRecord`, not reviewer case/intake companion storage.
  - Multiple publication candidates with the same actor normalize into one actor record with multiple accusation rollup items.
  - Status labels remain explicit and visible on public surfaces.
  - Public payload/rendered DOM omits banned fields: exact address, phone, family details, reporter clues, witness identity, confidential contact blobs, evidence blobs, and raw intake narrative.
- Live behavior to verify:
  - Anonymous visitor can load the new public actor route without auth.
  - Public page visibly renders actor name, city/region, accusation summaries or rollup list, and clear status label(s) in Spanish.
  - No confidential sections or reviewer-only controls appear.
  - Browser console and network logs stay clean during public route walkthrough.

## Constraints

- The current app has no public actor feature area at all; S04 must add new route(s), service(s), and page(s) rather than just tweaking existing reviewer screens.
- Supabase credentials may still be placeholders, so S04 should preserve the existing demo-storage fallback pattern used by `ReviewerModerationService` for local proof.
- Public pages must not couple to `ReviewerModerationService.telemetry`, `selectedCase`, or confidential companion types; those are reviewer concerns and create leakage risk.
- The only bounded publication fields currently authored in-product are `actorDisplayName`, `actorRole`, `incidentSummary`, `cityRegion`, `tags`, `sourceReportIds`, `sourceCaseTokens`, and `reviewStatus`. If public pages need more fields, they must be added intentionally through the bounded publication contract, not read from intake.

## Common Pitfalls

- **Reading from reviewer case views** — `ReviewerCaseView` includes `companions` with confidential contact and evidence. Build a separate public service/read model from `PublicationCandidateRecord` only.
- **Assuming one report equals one public actor page** — R010 explicitly needs accusation rollups. Group by normalized actor identity so repeated accusations can surface as a structured list.
- **Collapsing moderation certainty into a generic badge** — reuse the explicit moderation/publication statuses from S03 so public pages preserve review-state nuance required by R009/R014.
- **Treating `incidentLocation` as public-safe** — reviewer core records include raw reported location, which may be too specific. Prefer the bounded `cityRegion` publication field on the public page.
- **Relying on the current reviewer routed spec as a release gate** — `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` has a known harness/component-instance failure unrelated to S04 public records.

## Open Risks

- The current `PublicationCandidateRecord` supports multiple `sourceReportIds` and `sourceCaseTokens`, but `savePublicationCandidate()` always writes only the current report/token. S04 can still present rollups by grouping multiple candidate rows with the same actor name, but true multi-source aggregation may later need explicit reviewer-side merge support.
- Public visibility criteria are not fully encoded yet. The model carries `ready-for-publication`, `published`, `withheld`, and `removed`; planners should decide whether the public route shows only `published`, or also `ready-for-publication` with explicit labeling, and keep that rule consistent in service + UI + tests.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Angular | `analogjs/angular-skills@angular-routing` | available |
| Angular | `analogjs/angular-skills@angular-signals` | available |
| Angular forms | `analogjs/angular-skills@angular-forms` | available |
| Supabase/Postgres | `supabase/agent-skills@supabase-postgres-best-practices` | available |
| Frontend UI | `frontend-design` | installed |
