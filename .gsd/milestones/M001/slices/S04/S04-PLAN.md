# S04: Public actor records and accusation rollups

**Goal:** Deliver a Spanish-first public actor records surface that reads only bounded publication candidates, groups repeated accusations into actor-level rollups, and exposes explicit public status labels without leaking banned details.
**Demo:** An anonymous visitor can open the public actor route, browse a list of approved actor records, and view an actor detail page showing actor name, municipality/city context, accusation rollup entries, and visible moderation-status labels derived from approved publication candidates only.

## Must-Haves

- Public actor list/detail routes exist outside `/dashboard` and are reachable without reviewer auth.
- Public read models and rendering consume `PublicationCandidateRecord` only, never raw intake reports or confidential companion storage.
- Repeated approved accusations for the same actor are grouped into a structured rollup with explicit status labels.
- Public payloads and DOM omit banned detail classes: exact addresses, phone numbers, family details, reporter clues, witness identity, confidential contact blobs, evidence blobs, and raw intake narrative.
- Public copy remains Spanish-first and serious in tone.

## Proof Level

- This slice proves: integration
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`
- `pnpm --dir front-end test -- --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- `pnpm --dir front-end build`
- Live runtime check at `http://127.0.0.1:4200/actores` and an actor detail route confirming anonymous access, visible Spanish status labels, rollup rendering, and no console/network failures

## Observability / Diagnostics

- Runtime signals: public page empty/error states, visible status chips per accusation, and service-level fallback behavior between Supabase and demo storage.
- Inspection surfaces: browser UI under `/actores` and `/actores/:slug`, demo storage key `justice-ledger.publication-candidates`, and public-record route specs.
- Failure visibility: routed spec failures for anonymous access/wiring, service spec failures for grouping/redaction rules, and browser console/network logs during live walkthrough.
- Redaction constraints: public feature must read bounded publication-candidate fields only and never surface confidential companion, evidence, contact, address, phone, family, witness, or reporter-clue data.

## Integration Closure

- Upstream surfaces consumed: `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` storage contract, and S03 publication-candidate persistence/demo-storage behavior.
- New wiring introduced in this slice: unauthenticated public route tree in `front-end/src/app/app.routes.ts`, a dedicated `features/public-records` read/service layer, and public list/detail page composition.
- What remains before the milestone is truly usable end-to-end: S05 must chain anonymous intake submission, reviewer approval, and public actor display in one assembled proof and ideally replace the reviewer auth shim with configured auth.

## Tasks

- [x] **T01: Define the bounded public actor read model and rollup proof** `est:45m`
  - Why: S04 must first lock the safe public contract so later UI work cannot drift into reviewer-only or confidential fields; this task directly advances R008, R009, R010, and R011 by proving grouping, labeling, and redaction rules from `PublicationCandidateRecord`.
  - Files: `front-end/src/app/features/public-records/models/public-actor-record.model.ts`, `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`, `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`, `front-end/package.json`
  - Do: Create a dedicated public-records feature area and define actor-list/detail read models derived only from `PublicationCandidateRecord`; implement a read-focused service that loads publication candidates from the same Supabase/demo persistence seam used in S03, filters to the chosen public-visible statuses, normalizes actor identity, groups repeated accusations into actor rollups, generates stable public slugs, and emits only bounded fields such as actor name, actor role, city/region, incident summary, tags, and explicit status metadata; add focused specs that prove grouping across multiple candidates, preserve visible status labels, and assert banned fields never appear in the returned public model or derived serialized payload; add or update a targeted test script if needed so executors can run this spec in isolation.
  - Verify: `pnpm --dir front-end test -- --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
  - Done when: The public-records service exists, its spec passes, and the spec would fail if the service started reading reviewer/intake/confidential fields or stopped grouping repeated accusations for the same actor.
- [x] **T02: Wire anonymous public actor routes and Spanish-first list/detail pages** `est:1h15m`
  - Why: The slice is not complete until a real public visitor can reach an unauthenticated route and see bounded actor records rendered with explicit public labels; this task closes the user-facing path for R008, R009, R010, and R013 while preserving the S03 confidentiality boundary required by R011.
  - Files: `front-end/src/app/app.routes.ts`, `front-end/src/app/features/public-records/public-actor-records.routes.ts`, `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts`, `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html`, `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts`, `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html`, `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`
  - Do: Add a sibling public route tree such as `/actores` and `/actores/:slug` outside `/dashboard`; implement Spanish-first list and detail pages that consume the new public-records service, render actor name, municipality/city, accusation rollup items, and prominent status chips, and include bounded empty/error states with no reviewer-only controls; keep the visual tone serious and public-accountability oriented, using the frontend-design skill for polish without broadening the public field set; add routed specs proving anonymous navigation, list/detail rendering, and absence of dashboard auth redirects or reviewer actions on the public surface.
  - Verify: `pnpm --dir front-end test -- --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts`
  - Done when: Anonymous routed specs pass and the public pages render the required bounded record fields and explicit labels from the public-records service with no reviewer-only affordances.
- [x] **T03: Close the slice with integrated build and live public-surface verification** `est:45m`
  - Why: S04 needs proof that the new public routes, data access, and UI actually compose in the running app and remain observable when they fail; this task closes the integration proof and creates the handoff S05 needs.
  - Files: `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`, `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`, `front-end/src/app/app.routes.ts`, `.gsd/milestones/M001/slices/S04/S04-SUMMARY.md`
  - Do: Run the targeted public-record specs together with a production build, fix any route/test-script drift discovered by composition, then start the Angular app and perform a browser walkthrough of `/actores` and one actor detail route using seeded/demo publication-candidate data; verify anonymous access, Spanish-first labels, rollup rendering, clean console/network logs, and visible absence of confidential/reporter-only sections; document what passed, what storage/demo assumptions were used, and any known follow-up constraints for S05 in the slice summary.
  - Verify: `pnpm --dir front-end test -- --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts && pnpm --dir front-end build`, plus browser assertions against the live `/actores` flow
  - Done when: The combined automated checks pass, live browser verification confirms the public route works anonymously with clear status/rollup presentation and clean diagnostics, and S04 closeout notes are written for downstream execution.

## Files Likely Touched

- `front-end/src/app/app.routes.ts`
- `front-end/src/app/features/public-records/public-actor-records.routes.ts`
- `front-end/src/app/features/public-records/models/public-actor-record.model.ts`
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts`
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html`
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts`
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html`
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`
- `.gsd/milestones/M001/slices/S04/S04-SUMMARY.md`
