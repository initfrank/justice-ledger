---
id: S04
parent: M001
milestone: M001
provides:
  - Public actor list/detail routes, a bounded public read model, and actor-level accusation rollups derived only from approved publication candidates.
requires:
  - slice: S03
    provides: Reviewer moderation states, publication-candidate persistence, and actor publication decisions.
affects:
  - S05
key_files:
  - front-end/src/app/features/public-records/models/public-actor-record.model.ts
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.ts
  - front-end/src/app/features/public-records/public-actor-records.routes.ts
  - front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts
  - front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts
  - front-end/src/app/features/public-records/public-actor-records.routes.spec.ts
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts
  - front-end/package.json
  - .gsd/REQUIREMENTS.md
key_decisions:
  - Public actor visibility is limited to publication candidates in `ready-for-publication` and `published`, with public labels preserved on each rollup entry.
  - The public actor surface lives under unauthenticated `/actores` routes outside `/dashboard` and exposes observability through public telemetry panels instead of reviewer shells.
  - Public redaction is enforced by construction: the public service reads only publication-candidate fields rather than filtering raw intake or confidential companion records after the fact.
patterns_established:
  - Public records should mirror the S03 storage seam by reading only `publication_candidates` / `justice-ledger.publication-candidates`, then normalize actor identity and group repeated accusations into one actor record.
  - Anonymous route specs are a reliable way to prove `/actores` does not touch reviewer auth while still rendering Spanish-first public status labels and rollups.
  - When this slice regresses, check the targeted public-record spec script first, then the `/actores` observability panels, then browser console/network logs.
observability_surfaces:
  - front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts
  - front-end/src/app/features/public-records/public-actor-records.routes.spec.ts
  - data-testid="public-actor-list-observability"
  - data-testid="public-actor-detail-observability"
  - localStorage key `justice-ledger.publication-candidates`
  - Live browser UI under `/actores` and `/actores/:slug`
  - Browser console and network logs during the public walkthrough
drill_down_paths:
  - .gsd/milestones/M001/slices/S04/tasks/T01-SUMMARY.md
  - .gsd/milestones/M001/slices/S04/tasks/T02-SUMMARY.md
  - .gsd/milestones/M001/slices/S04/tasks/T03-SUMMARY.md
duration: ~3h20m
verification_result: passed
completed_at: 2026-03-17T14:21:00-04:00
---

# S04: Public actor records and accusation rollups

**Shipped an anonymous Spanish-first `/actores` public surface backed only by bounded publication candidates, with grouped accusation rollups, visible status labels, and verified redaction boundaries.**

## What Happened

S04 turned the moderated publication output from S03 into a real public feature instead of leaving publication as an internal-only concept. The slice introduced a dedicated `features/public-records` area with explicit list/detail read models that only expose bounded publication-candidate fields. The new `PublicActorRecordsService` mirrors the existing Supabase/demo persistence seam, filters visibility to `ready-for-publication` and `published`, normalizes actor identity across accent/case differences, generates stable public slugs, and groups repeated accusations into one actor-level record with per-entry public status metadata.

On top of that read model, the slice wired a new unauthenticated route tree under `/actores` and `/actores/:slug` outside `/dashboard`. The list page renders Spanish-first public summaries, municipality/city context, accusation counts, visible status chips, and explicit empty/error/loading states. The detail page resolves a slug to the bounded actor record and shows the rollup entries, public case tokens, tags, and public-facing redaction copy that makes the missing confidential fields explicit.

The slice also closed the redaction boundary in a way future work can trust. Instead of reading raw intake reports and trying to hide unsafe fields at render time, the public service reads only publication candidates. The specs prove that withheld candidates stay hidden, same-actor records collapse into one rollup, visible status labels remain intact, and banned detail classes never appear in the returned public model or its serialized payload.

At slice closeout, the assembled public surface was verified against the running app using demo publication-candidate data in `justice-ledger.publication-candidates`. The live walkthrough confirmed anonymous access, Spanish-first copy, grouped rollups, visible `Publicado` / `Listo para publicación` labels, and the absence of reviewer-only or confidential strings on the public DOM.

## Verification

Passed automated verification:

- `cd front-end && pnpm run test:public-actor-records`
  - Result: 5/5 targeted specs passed (`public-actor-records.service.spec.ts` + `public-actor-records.routes.spec.ts`)
- `cd front-end && pnpm run build`
  - Result: production build succeeded
  - Note: existing bundle-budget warnings remain, but no S04-specific build failures appeared

Passed live runtime verification at `http://127.0.0.1:4200/actores` and `http://127.0.0.1:4200/actores/agente-jose-nunez-policia-municipal-san-pedro` using seeded demo publication-candidate data:

- Anonymous visitor reached the public routes with no reviewer auth redirect.
- Spanish-first headings, public summaries, and visible status labels rendered correctly.
- The list showed `2 actores visibles` and `3 síntesis públicas en circulación` from demo storage.
- The José Núñez detail page showed two rollup entries under one actor record, with tokens `JL-1111-AAAA-BBBB-0001` and `JL-1111-AAAA-BBBB-0002` visible.
- Browser assertions passed for the public list and detail views.
- Browser console logs were clean and browser network error logs were empty during the walkthrough.
- Direct DOM inspection confirmed reviewer/confidential strings and seeded withheld/confidential values stayed absent from the public surface.

## Requirements Advanced

- R015 — S04 now consumes the moderated publication-candidate chain in a durable public read model, which strengthens the record-preservation path S05 will assemble end-to-end.
- R016 — S04 completed the public-display leg of the milestone flow, leaving S05 to prove the whole intake → moderation → public chain in one assembled demonstration.

## Requirements Validated

- R008 — Public actor list/detail pages now show bounded actor name, city context, and accusation summaries from approved publication candidates.
- R009 — Public records visibly distinguish status using prominent Spanish labels such as `Publicado` and `Listo para publicación`.
- R010 — Repeated accusations for the same actor now roll up into one public actor record with multiple visible entries.
- R011 — Public pages and payloads were proven to omit banned sensitive details, reviewer strings, withheld rows, and seeded confidential values.
- R014 — Public-facing certainty labels are now proven on the anonymous actor-record surface, complementing the internal moderation proof from S03.

## New Requirements Surfaced

- None.

## Requirements Invalidated or Re-scoped

- None.

## Deviations

The written plan’s literal `pnpm --dir front-end test -- --watch=false ...` form is not stable in this Windows harness/repo combination because the extra forwarded `--` reaches Angular CLI and fails schema validation before tests run. The slice used the repo-equivalent working verification path instead: `cd front-end && pnpm run test:public-actor-records`.

## Known Limitations

- Live proof still depends on the demo/local-storage publication-candidate seam when checked-in Supabase credentials are placeholders.
- The public feature only groups repeated accusations by normalized actor name/role/city-region equality; more advanced clustering/deduplication is deferred beyond M001.
- `ng build` still reports pre-existing bundle-budget warnings on the initial bundle and `intake-page.component.css`.

## Follow-ups

- S05 should execute one assembled proof that starts from anonymous intake, passes through reviewer moderation/publication, and ends on the real public `/actores` surface using the same bounded publication-candidate seam.
- If S05 or later slices need more robust publication proofs, they should preserve the current public read boundary and avoid introducing any direct dependency on raw intake or confidential companion stores.
- Later milestones can improve actor matching/clustering beyond the current normalized-string grouping without weakening the public redaction contract.

## Files Created/Modified

- `front-end/src/app/features/public-records/models/public-actor-record.model.ts` — defined bounded public list/detail/rollup contracts and public status-display types.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — added publication-candidate-only loading, grouping, slugging, visibility filtering, and telemetry.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — proved grouping, status retention, and banned-field redaction.
- `front-end/src/app/features/public-records/public-actor-records.routes.ts` — added the lazy public `/actores` route tree.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` — implemented public list-page loading, telemetry, and presentation helpers.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` — rendered the Spanish-first public list UI with bounded summaries and test hooks.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` — implemented slug-based detail loading and bounded observability state.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html` — rendered the public detail/rollup surface with explicit redaction-oriented copy.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — proved anonymous route access, list/detail rendering, and absence of reviewer controls.
- `front-end/package.json` — added and expanded `test:public-actor-records` as the stable targeted verification entrypoint.
- `.gsd/REQUIREMENTS.md` — marked S04 public-surface requirements validated with execution-backed proof.
- `.gsd/DECISIONS.md` — recorded the public read-boundary decision for actor records.

## Forward Intelligence

### What the next slice should know
- The public actor surface is safe because it never reads intake/core/confidential stores directly; S05 should preserve that architecture and prove the end-to-end chain by driving data into `publication_candidates`, not by bypassing it.
- The Windows-safe verification command in this repo is `cd front-end && pnpm run test:public-actor-records` rather than the plan’s `pnpm --dir front-end test -- --watch=false ...` form.
- Live public verification is easiest when you seed `justice-ledger.publication-candidates` with demo rows that use the reviewer service’s storage shape (`report_id`, `case_token`, `actor_display_name`, `review_status`, timestamps, etc.).

### What's fragile
- Actor grouping is currently based on normalized string equality for name/role/city-region — this is enough for M001 but will miss fuzzier duplicates and could split the same actor if future moderation data becomes less consistent.
- The demo-storage seam is reliable for local proof, but it can hide Supabase-specific shape drift if later slices stop checking the shared publication-candidate contract carefully.

### Authoritative diagnostics
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — best first signal for redaction, grouping, slugging, and visible-status regressions because it operates directly at the public data-boundary layer.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — best route/auth signal because it proves anonymous `/actores` access and absence of reviewer UI leakage.
- `data-testid="public-actor-list-observability"` and `data-testid="public-actor-detail-observability"` — fastest live-runtime signal for phase/source/count drift when the UI looks empty or wrong.
- `justice-ledger.publication-candidates` — authoritative demo-storage inspection surface because it is the exact fallback source the public service reads in local verification.

### What assumptions changed
- The plan assumed the generic `pnpm --dir front-end test -- --watch=false ...` command would be the slice-level verification path — in this harness it is not reliable, so the slice standardized on the package script / direct Angular CLI form instead.
- It was possible the public UI would need to post-filter unsafe data from broader records — the implemented slice avoided that entirely by constraining the service to publication candidates only.
