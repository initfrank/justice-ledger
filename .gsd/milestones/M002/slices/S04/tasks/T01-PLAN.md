---
estimated_steps: 5
estimated_files: 3
---

# T01: Convert public publication reads to the live Supabase truthfulness contract

**Slice:** S04 — Public live-read publication surface
**Milestone:** M002

## Description

Replace the remaining config-based demo/local branching in the public-record data seam with the same live-read truthfulness pattern already proven on the reviewer side. This task should make `PublicActorRecordsService` the authoritative source for whether public publication data was actually read from Supabase or is blocked, while preserving the existing bounded public model, visible-status filtering, grouping, and slug lookup behavior. Relevant installed skill: `vercel-react-best-practices` as a lightweight reference for keeping data flow and state derivation simple; do not expand scope into unrelated performance refactors.

## Steps

1. Refactor `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` so the main `/actores` and `/actores/:slug` read path always attempts the live Supabase publication seam and reports blocked live-read state when the Supabase client/config/read fails instead of selecting demo/local storage.
2. Keep the current bounded public transformation behavior intact: preserve visible-status filtering, actor grouping/rollup, slug loading, and the redaction boundary enforced by `public-actor-record.model.ts`.
3. Extend or reshape the service telemetry so it carries the public-read truthfulness fields this slice needs: live source, live-read status, fallback-disabled state, completed phases, blocking phase, and redacted diagnostics/public-safe messaging.
4. Replace or extend `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` to prove successful reads from `publication_candidates`, blocked missing-client/config/read-error states, no silent fallback, and bounded-public output shape for both list and detail access.
5. Run the targeted public service spec and fix any contract drift until the service seam is stable for the route/UI work in T02.

## Must-Haves

- [ ] `PublicActorRecordsService` treats Supabase as the only authoritative main-path public source and does not silently switch to demo/local publication data.
- [ ] Service telemetry exposes enough truthfulness detail for public list/detail routes to render success and blocked states without re-deriving source or failure semantics.
- [ ] Existing public redaction, grouping, visible-status filtering, and slug behavior remain intact.
- [ ] Service tests prove both successful live publication reads and blocked/no-fallback behavior.

## Verification

- `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
- Confirm the passing spec explicitly covers success from `publication_candidates` plus blocked missing-client/config/read-error cases with `fallbackDisabled: true`.

## Observability Impact

- Signals added/changed: public-read telemetry fields for source, live-read status, completed phases, blocking phase, fallback-disabled, and redacted diagnostics/message.
- How a future agent inspects this: `PublicActorRecordsService` return/telemetry contract and `src/app/features/public-records/data-access/public-actor-records.service.spec.ts`.
- Failure state exposed: blocked live public read becomes inspectable without serving demo/local records as if they were production truth.

## Inputs

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — reuse its live-read truthfulness vocabulary and blocked-state shaping pattern.
- `front-end/src/app/core/services/supabase.service.ts` — missing/null client must be treated as a blocked live dependency, not permission to fall back.
- S03 summary insight: the `publication_candidates` row shape preserved by reviewer save/readback is now the upstream contract the public-read seam must consume directly.

## Expected Output

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — live-only public read contract with explicit blocked/no-fallback telemetry.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — targeted proof for successful and blocked public publication reads.
- `front-end/src/app/features/public-records/models/public-actor-record.model.ts` — touched only if the telemetry/result typing needs a bounded-public contract update without widening exposed public fields.
