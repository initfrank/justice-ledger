---
estimated_steps: 5
estimated_files: 6
---

# T02: Render public observability truth on list/detail routes and align routed proof

**Slice:** S04 — Public live-read publication surface
**Milestone:** M002

## Description

Finish the slice by wiring the richer public-read telemetry into the anonymous `/actores` list and `/actores/:slug` detail routes, then update the routed/public proof so it validates the live publication contract instead of the old `demo-storage` assumptions. Relevant installed skill: `agent-browser` only if you choose optional local UI verification after the required automated tests pass; the required completion bar for this task is automated proof plus build health.

## Steps

1. Update `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` and `.html` to render the service telemetry directly on both success and blocked branches, including live source, live-read status, blocking phase, fallback-disabled wording, and Spanish-first public-safe copy.
2. Update `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` and `.html` to use the same direct-telemetry pattern for detail loads, including the case where the underlying live read succeeds but a slug is not found.
3. Keep anonymous access, bounded public rendering, and status/rollup presentation intact; do not add reviewer controls or leak confidential/reviewer-only fields onto the public routes.
4. Rewrite `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` so routed proof asserts the live Supabase truthfulness contract on `/actores` and `/actores/:slug`, including blocked no-fallback behavior for anonymous visitors.
5. Update `front-end/src/app/end-to-end-publication-proof.spec.ts` only as far as needed so its public-read expectations no longer encode `demo-storage` as the public source of truth, then run the routed public spec, the cross-slice reviewer gate, and the app build.

## Must-Haves

- [ ] Public list/detail pages render the service telemetry directly and stay truthful on both success and blocked live-read states.
- [ ] Visitor-facing blocked copy remains generic/Spanish-first while still making it explicit that no demo/local fallback was used.
- [ ] Routed proof covers anonymous access plus public observability truth without reintroducing demo-source assumptions.
- [ ] Cross-slice verification confirms S04 did not break the S03 reviewer/publication contract or overall build.

## Verification

- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts`
- `pnpm --dir front-end run test:reviewer-moderation`
- `pnpm --dir front-end run build`

## Observability Impact

- Signals added/changed: public observability card content on list/detail now reflects the service telemetry fields introduced in T01.
- How a future agent inspects this: `/actores` and `/actores/:slug` templates, routed spec assertions, and optional local browser verification if needed.
- Failure state exposed: anonymous visitors and operators can see that a live public read is blocked and that the main loop did not silently fall back.

## Inputs

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — T01’s live-only public telemetry/result contract.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` and `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — reference pattern for rendering service telemetry directly on route surfaces.
- T01 output insight: the route layer should consume the service truth signal as-is instead of rebuilding source/failure state from `loadError` or empty-state heuristics.

## Expected Output

- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` and `.html` — truthful public list observability rendering.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` and `.html` — truthful public detail observability rendering.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — routed proof for anonymous live-read success and blocked/no-fallback states.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — public-read expectations aligned with the live publication source of truth.
