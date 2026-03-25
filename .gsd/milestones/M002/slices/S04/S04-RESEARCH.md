# S04 — Research

**Date:** 2026-03-18

## Summary

S04 owns the active public-read requirements: R033, R034, and R036, and also supports R035 and R037 by ensuring the public `/actores` and `/actores/:slug` surfaces are truthful about whether they are reading live Supabase publication data or are blocked. The current public-record implementation is not yet aligned with the milestone contract. `PublicActorRecordsService` still branches between Supabase and demo storage based on config presence, its telemetry only exposes a coarse `phase/source/message` shape, and both routed specs and the existing end-to-end proof still assert `demo-storage` behavior.

The good news is that the public slice is structurally straightforward because S02/S03 already established the main pattern to reuse: Supabase-only main-path reads, `fallbackDisabled: true`, phase-attributed telemetry, and UI observability rendered directly from the service seam instead of re-derived component state. S04 should apply that pattern to `publication_candidates` reads for both list and detail, while preserving the existing bounded public model/rollup behavior and the row shape preserved by S03.

## Recommendation

Convert `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` to a Supabase-only main-path read service with explicit live-read telemetry, and thread that telemetry directly into the list/detail UI just like reviewer queue/detail already do. Keep demo/local publication storage only for isolated tests if needed, but remove it from the main `/actores` product loop. Define success by a completed live read from `publication_candidates`; define failure by a blocked live read with `fallbackDisabled: true`, a blocking phase, and redacted operator diagnostics.

Do the service contract first, because everything downstream depends on it: component copy, specs, and S05 proof all need the public surface to stop presenting demo data as authoritative. Keep the public-facing error copy generic/Spanish-first per D011, but include an observability card that truthfully shows source/status/fallback-disabled state for operators and milestone verification.

## Implementation Landscape

### Key Files

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — primary S04 seam. Currently loads `publication_candidates` from Supabase **or** demo storage, filters visible statuses via `PUBLIC_VISIBLE_STATUSES`, groups by normalized actor identity, and exposes only coarse telemetry (`phase`, `source`, counts, `message`). This file needs the S02-style truthfulness contract: Supabase-only main-path reads, no silent demo fallback, explicit live-read status, fallback-disabled state, completed phases, blocking phase, and operator diagnostics.
- `front-end/src/app/features/public-records/models/public-actor-record.model.ts` — bounded public record model already looks correct for S04. It only carries public fields (`actorDisplayName`, `actorRole`, `cityRegion`, statuses, rollup, `sourceCaseTokens`) and should stay the public redaction boundary.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.ts` — thin loader over the service. Likely only needs minimal updates to surface richer telemetry and keep `loadError` aligned with the new blocked-state contract.
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` — current observability card only shows `phase`, counts, and message, and the header still renders `demo-storage` as a normal source. Update this template to mirror the reviewer observability pattern: explicit source label, live-read status, fallback-disabled wording, blocking phase, and blocked-state copy that says the main path did not fall back silently.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.ts` — detail loader currently just calls `loadRecordBySlug()`. It should continue using the service seam directly; avoid inventing component-local source/status derivation.
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html` — detail observability card currently shows `phase`, `source`, last visible update, and message, but no explicit truthfulness fields. It should render the richer public telemetry directly, including blocked state.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — route proof still stubs and expects `source: 'demo-storage'`. This must be updated to the new live-read telemetry contract and to prove anonymous visitors can still access `/actores` and `/actores/:slug` without auth while seeing truthful public observability.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — current service proof covers grouping, redaction, and slug loading, but only against demo storage. Extend/replace it with live Supabase read contract coverage: success from `publication_candidates`, blocked read when Supabase/config/read fails, no silent fallback, visible-status filtering, and retention of bounded public fields.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — still proves the old demo-storage chain. S04 should at least realign the public-read portion so it no longer encodes demo-storage as the public source of truth; S05 will own the full live end-to-end proof.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — authoritative pattern to follow. `readReviewerDatasetFromSupabase()` and the queue/detail load methods show the exact telemetry style S04 should reuse: `source: 'supabase'`, `fallbackDisabled: true`, `liveReadStatus`, completed phases, blocking phase, generic user messages, and structural operator diagnostics.
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — useful reference for the telemetry shape and naming conventions already used in M002. Public-record telemetry should stay smaller than reviewer telemetry but should reuse the same truthfulness vocabulary.
- `front-end/src/app/core/services/supabase.service.ts` — provides the null/non-null Supabase readiness seam. Public reads should treat missing client/config as a blocked live path, not as permission to read demo storage.

### Build Order

1. **Service contract first** in `public-actor-records.service.ts`.
   - Remove main-loop demo branching.
   - Add explicit public live-read telemetry and blocked error shaping.
   - Keep the current grouping/redaction/slug logic unchanged except where required by telemetry.
   - This unblocks every other file.
2. **List/detail observability rendering** next.
   - Update both public pages to render service telemetry directly, especially blocked/no-fallback states.
   - Keep public copy generic and Spanish-first.
3. **Service + route proof** after UI wiring.
   - Update `public-actor-records.service.spec.ts` and `public-actor-records.routes.spec.ts` to the new contract.
   - Preserve existing bounded-public assertions (no confidential fields, anonymous access allowed).
4. **Cross-slice proof alignment** last.
   - Update `end-to-end-publication-proof.spec.ts` only as far as needed so the public read portion no longer institutionalizes demo-storage assumptions.
   - Leave the full real Supabase walkthrough for S05.

### Verification Approach

- Run targeted public-read proof first:
  - `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- Run the existing reviewer fast gate to confirm S04 didn’t break the publication row contract inherited from S03:
  - `pnpm --dir front-end run test:reviewer-moderation`
- Run the broad app build:
  - `pnpm --dir front-end run build`
- Observable behaviors to assert:
  - `/actores` reads from live Supabase publication data and does not silently show demo/local records.
  - `/actores/:slug` loads only bounded public fields derived from `publication_candidates`.
  - When live public reads are blocked (missing config, missing client, PostgREST/RLS/read error), telemetry reports blocked live-read state with fallback disabled and the UI says no demo/local fallback was used.
  - Anonymous access remains allowed; no reviewer controls or confidential details leak onto public pages.

## Constraints

- The public read path must preserve the bounded public model already enforced by `public-actor-record.model.ts` and its spec; S04 is about live truthfulness, not widening public data exposure.
- S03’s saved `publication_candidates` row shape is now the upstream contract. Public reads should consume that row shape directly instead of reshaping around component-local assumptions.
- Per D011, public-facing failure copy should stay generic, while operator-meaningful truth signals should come through the existing observability card pattern.
- `SupabaseService` returns `null` when config is missing; in M002 main-loop terms that is a blocked live dependency, not a reason to use demo storage.

## Common Pitfalls

- **Reintroducing demo fallback through config checks** — `hasConfiguredSupabase()` currently selects between Supabase and demo storage. For S04 main-path truthfulness, missing config must produce a blocked live-read state, not a data-source branch.
- **Letting routed specs keep demo assumptions alive** — both public route specs currently hardcode `source: 'demo-storage'`. If these are only minimally patched, they will keep validating the pre-S04 behavior instead of the milestone contract.
- **Deriving observability in components instead of rendering the service seam** — S02/S03 explicitly learned this lesson. Public pages should render the authoritative service telemetry directly to avoid masking blocked states.
- **Treating detail lookup misses as ordinary empty state** — `loadRecordBySlug()` currently falls back to loading all records and then throws if the slug is absent. Preserve that behavior, but ensure telemetry still reflects whether the underlying live read succeeded vs. the slug simply not existing.

## Open Risks

- Public `publication_candidates` reads may hit a distinct RLS/PostgREST behavior from reviewer reads even though S03 wrote the rows successfully; S04 needs explicit blocked-read handling for that seam.
- S05’s end-to-end proof file still encodes demo-storage assumptions, so any S04 proof update should be scoped carefully to avoid accidentally claiming the full live walkthrough is already done.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Browser automation / local UI verification | `agent-browser` | available |
| Angular/React component performance patterns | `vercel-react-best-practices` | available |
