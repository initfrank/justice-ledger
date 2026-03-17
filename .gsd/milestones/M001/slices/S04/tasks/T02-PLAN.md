---
estimated_steps: 5
estimated_files: 7
---

# T02: Wire anonymous public actor routes and Spanish-first list/detail pages

**Slice:** S04 — Public actor records and accusation rollups
**Milestone:** M001

## Description

Expose the bounded public record model through a real unauthenticated route tree and serious Spanish-first UI. This task should add public routes outside `/dashboard`, render actor list and detail pages from the new service, and prove anonymous navigation plus absence of reviewer-only controls with focused routed specs. Relevant skills: `frontend-design` for polished but restrained public-accountability presentation and `analogjs/angular-skills@angular-routing` for route setup/testing.

## Steps

1. Add a dedicated public route definition file for `/actores` and `/actores/:slug`, then wire it into `front-end/src/app/app.routes.ts` as a sibling public surface with no auth guard.
2. Implement a list page that loads actor records from `PublicActorRecordsService` and renders Spanish-first headings, municipality/city context, accusation counts or previews, explicit status chips, and bounded empty/error states suitable for anonymous visitors.
3. Implement a detail page that resolves one actor by slug, renders the actor name, city/region, accusation rollup entries, tags/role if available, and prominent status labels, while keeping reviewer-only actions and confidential sections entirely absent.
4. Keep the field set bounded to the T01 public model only; do not widen the surface by reading raw intake text, companions, or reviewer detail structures. Use stable test IDs/selectors where the routed specs need them.
5. Add `public-actor-records.routes.spec.ts` covering anonymous access to list/detail routes, expected Spanish-first rendering, rollup/status visibility, and proof that navigation does not redirect to auth or show dashboard-specific controls.

## Must-Haves

- [ ] `/actores` and `/actores/:slug` are reachable without auth and render bounded actor records from the public service.
- [ ] Routed specs prove Spanish-first public rendering and absence of reviewer-only/auth-guard behavior on the public surface.

## Verification

- `pnpm --dir front-end test -- --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- Manually inspect the route spec to ensure it asserts anonymous navigation, visible status labels, and no dashboard reviewer controls.

## Observability Impact

- Signals added/changed: visible empty/error/public-status UI states and stable route-level DOM hooks for future browser assertions.
- How a future agent inspects this: load `/actores` or run `public-actor-records.routes.spec.ts` to isolate route/rendering regressions.
- Failure state exposed: auth miswiring, missing slug resolution, or accidental reviewer-control leakage becomes visible through routed spec failures and public-page state.

## Inputs

- `front-end/src/app/app.routes.ts` — existing top-level route wiring where the new public branch must be added.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — T01 output supplying bounded actor list/detail data.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — confirms reviewer routing remains isolated under `/dashboard` and should not be reused for the public surface.

## Expected Output

- `front-end/src/app/features/public-records/public-actor-records.routes.ts` — unauthenticated public actor route tree.
- `front-end/src/app/features/public-records/pages/actor-records-list/*` — Spanish-first public actor list page implementation.
- `front-end/src/app/features/public-records/pages/actor-record-detail/*` — Spanish-first public actor detail page implementation.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — route/render proof for anonymous public access.
- `front-end/src/app/app.routes.ts` — top-level integration of the new public route tree.
