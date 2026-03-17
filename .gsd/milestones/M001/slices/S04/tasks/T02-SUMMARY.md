---
id: T02
parent: S04
milestone: M001
provides:
  - Anonymous /actores list-detail routes with Spanish-first bounded public actor rendering and routed proof against auth/reviewer leakage.
key_files:
  - front-end/src/app/app.routes.ts
  - front-end/src/app/features/public-records/public-actor-records.routes.ts
  - front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts
  - front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html
  - front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts
  - front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html
  - front-end/src/app/features/public-records/public-actor-records.routes.spec.ts
  - front-end/package.json
key_decisions:
  - The public actor surface lives under a sibling unauthenticated /actores route tree and exposes service telemetry through explicit list/detail observability panels instead of sharing any dashboard reviewer shell.
patterns_established:
  - Public Angular route specs can prove anonymous access by asserting authService.session is never called for /actores while checking Spanish-first DOM plus absence of reviewer-only strings like Acceso revisor, Contacto seguro, and No publicar.
observability_surfaces:
  - Route-level DOM hooks on public list/detail pages, PublicActorRecordsService telemetry panels, the routed spec at src/app/features/public-records/public-actor-records.routes.spec.ts, and live browser verification under /actores and /actores/:slug
duration: 2h
verification_result: passed
completed_at: 2026-03-17T14:21:00-04:00
blocker_discovered: false
---

# T02: Wire anonymous public actor routes and Spanish-first list/detail pages

**Added unauthenticated /actores list-detail routes with bounded Spanish public actor pages, observability hooks, and routed proof that dashboard controls stay out of the public surface.**

## What Happened

Wired a dedicated `features/public-records/public-actor-records.routes.ts` tree into `front-end/src/app/app.routes.ts` so `/actores` and `/actores/:slug` are reachable outside `/dashboard` with no auth guard.

Built a Spanish-first list page that loads the bounded T01 service output, surfaces visible telemetry and empty/error/loading states, highlights one featured actor record, and renders municipality/city context, accusation totals, preview text, and explicit status chips without widening the public field set.

Built a detail page that resolves a slug through `PublicActorRecordsService`, shows actor name, role, city/region, visible status labels, rollup entries, tags, and token context, and explicitly states that confidential contact/testimony/evidence/raw narrative material is absent from the public record.

Added a focused routed spec that proves anonymous visitors can open `/actores` and `/actores/:slug`, see Spanish-first public text plus visible status labels and rollups, and do not hit auth redirects or dashboard reviewer controls.

Extended `test:public-actor-records` so it now runs both the service spec and the new routed spec together.

## Verification

Passed:

- `pnpm --dir front-end exec ng test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --browsers ChromeHeadless`
- `pnpm --dir front-end exec ng test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts --browsers ChromeHeadless`
- `pnpm --dir front-end build` (build completes; existing bundle budget warning still reports on initial chunk size)

Live browser verification passed at `http://127.0.0.1:4200/actores` and `http://127.0.0.1:4200/actores/patrulla-mx-41-unidad-policial-ciudad-de-mexico`:

- Anonymous navigation reached the public list and detail routes.
- Spanish headings, visible status labels, and rollup content rendered correctly.
- Reviewer-only controls/text were absent from the rendered public detail page.
- No failed network requests were captured.
- Console output on the verified public pages was clean; only earlier unrelated dev/auth-page autocomplete warnings remained in the buffer.

Also manually inspected `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` to confirm it asserts anonymous access, Spanish-first rendering, status visibility, and absence of dashboard reviewer controls.

Note: the literal plan command shape `pnpm --dir front-end test -- --watch=false --include ...` still fails in this workspace because Angular receives an extra forwarded `--` through the package script wrapper and rejects it during schema validation. Direct `pnpm exec ng test ...` is the stable verification path here.

## Diagnostics

Inspect later via:

- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html`
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html`
- list/detail telemetry panels: `data-testid="public-actor-list-observability"` and `data-testid="public-actor-detail-observability"`
- route DOM hooks: `public-actor-list-page`, `public-actor-detail-page`, `public-actor-rollup-list`, and `public-actor-rollup-entry`
- live browser flow under `/actores`

Failures should now show up as visible loading/empty/error public states, missing status chips, slug-detail lookup errors, or routed spec failures rather than silent auth miswiring.

## Deviations

Used `pnpm --dir front-end exec ng test ...` for verification instead of the literal `pnpm --dir front-end test -- --watch=false ...` shape because the shared package-script wrapper currently injects an extra `--` that breaks Angular CLI schema validation before tests run.

## Known Issues

- `pnpm --dir front-end build` still emits the pre-existing initial bundle budget warning (`537.86 kB` vs `500 kB`) but completes successfully.
- The browser assert helper used for manual verification does not support negative text checks via `checked:false`, so absence of reviewer-only text was confirmed by routed spec assertions plus direct page inspection instead of a single all-in-one browser_assert call.

## Files Created/Modified

- `front-end/src/app/app.routes.ts` — added the unauthenticated `/actores` route branch as a sibling to intake/auth/dashboard.
- `front-end/src/app/features/public-records/public-actor-records.routes.ts` — created the lazy public list/detail route tree.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` — added bounded list-page loading, telemetry, and status/presentation helpers.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` — implemented the Spanish-first public list UI with visible empty/error/loading states and stable test hooks.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` — added slug-based detail loading with bounded observability and reload/back actions.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html` — implemented the public detail/rollup presentation with explicit redaction-oriented copy and stable selectors.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — added anonymous route/render proof for list/detail pages and absence of reviewer controls.
- `front-end/package.json` — expanded `test:public-actor-records` to cover both service and routed public-record specs.
