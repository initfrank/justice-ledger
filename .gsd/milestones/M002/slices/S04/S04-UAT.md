# S04: Public live-read publication surface — UAT

**Milestone:** M002
**Written:** 2026-03-18

## UAT Type

- UAT mode: artifact-driven
- Why this mode is sufficient: The slice plan explicitly marks S04 as integration proof with no required real runtime or human-only verification. The shipped contract is proven through targeted service, routed, and cross-slice specs plus build verification, and the public observability surfaces can be inspected directly in the templates and route tests.

## Preconditions

- Install dependencies and use the existing workspace from `C:\Users\fafv5\source\repos\justice-ledger`.
- Do not rely on demo/local publication fallback; the slice intentionally disables it on the main public loop.
- For automated proof, use the current test environment where `SupabaseService.supabaseClient` may be unavailable; this is expected to exercise the blocked/no-fallback branch in the cross-slice proof.
- If doing an optional local visual check, run the front-end locally and open `/actores` and `/actores/:slug` with the current build.

## Smoke Test

Run:

`pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`

Quick confirmation:
- The suite passes.
- Public route/service proof includes no-fallback telemetry.
- No assertion expects `demo-storage` as the public source of truth.

## Test Cases

### 1. Public actor list reads through the live-only publication seam

1. Run `pnpm --dir front-end test --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts`.
2. Inspect the passing expectations in `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`.
3. **Expected:** The service proves that `/actores` reads `publication_candidates` from Supabase, filters to public-visible statuses, groups records into bounded public actor rollups, and reports `source: 'supabase'` with `fallbackDisabled: true`.

### 2. Public actor list shows blocked live-read truth instead of demo/local fallback

1. Run `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts --include src/app/end-to-end-publication-proof.spec.ts`.
2. Focus on the blocked public list assertions exercised when the Supabase client is unavailable.
3. **Expected:** `/actores` renders public-safe Spanish error copy, the observability card shows `liveReadStatus: blocked`, the blocking phase, `fallbackDisabled`, and source `supabase`, and the page explicitly does not switch to `demo-storage` or any local replacement.

### 3. Public actor detail preserves bounded public rendering and slug truth

1. Run `pnpm --dir front-end test --watch=false --include src/app/features/public-records/public-actor-records.routes.spec.ts`.
2. Review the detail-route assertions for a matched slug and for the slug-miss case.
3. **Expected:** `/actores/:slug` renders only bounded public actor fields and rollups, exposes detail-route observability from the same telemetry seam, and distinguishes a successful live read with no matching slug from a blocked live read.

### 4. Cross-slice public proof stays truthful in the current environment

1. Run `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts`.
2. Verify the proof exercises intake failure visibility, then checks the public list contract under missing client conditions.
3. **Expected:** The proof confirms the current environment does not silently write to local/demo storage, and the public route shows blocked live-read observability instead of pretending the publication loop succeeded through demo data.

### 5. Upstream reviewer publication contract still holds after public-route changes

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Let the reviewer service and workflow suites complete.
3. **Expected:** The reviewer moderation and publication-candidate persistence proof still passes, confirming S04 did not break the S03 dependency that feeds the public publication seam.

### 6. Final shipped templates still build

1. Run `pnpm --dir front-end run build`.
2. Review the output.
3. **Expected:** The build succeeds. Pre-existing bundle budget and `intake-page.component.css` warnings may still appear, but there should be no build failure introduced by S04.

## Edge Cases

### Blocked public read with missing Supabase client

1. Run `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts` in the current environment.
2. **Expected:** The public list route shows blocked live-read observability, mentions no fallback demo/local replacement, and does not leak confidential intake data into the public surface.

### Successful live read but no slug match

1. Inspect or run the slug-miss assertions in `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`.
2. **Expected:** The detail route reports the slug-specific failure truthfully without implying a blocked Supabase dependency and without showing reviewer-only or confidential data.

## Failure Signals

- `demo-storage` or local publication data appears as the public source of truth on `/actores` or `/actores/:slug`.
- Public observability cards do not show `source`, `liveReadStatus`, `fallbackDisabled`, `blockingPhase`, or `completedPhases`.
- A blocked live read renders only a generic empty state and hides the no-fallback condition.
- Public pages expose confidential contact details, internal notes, or other non-bounded reviewer/intake data.
- `pnpm --dir front-end run test:reviewer-moderation` fails after public-surface changes.
- `pnpm --dir front-end run build` fails.

## Not Proven By This UAT

- A real published actor becoming visible end-to-end from live intake → reviewer moderation → public display in the actual Supabase project. That remains S05.
- Production browser rendering against a live Supabase-backed success case. This UAT proves the shipped contract artifact-side and in routed tests, including the blocked branch currently exercised in this environment.

## Notes for Tester

This slice intentionally treats blocked live reads as a valid, truthful outcome. Do not treat the absence of demo/local fallback as a bug; that is the product requirement for M002.

If you see `Error: Unknown argument: reporter` while trying to run a plan command with `--reporter=spec`, that is command drift in the written plan for this workspace. Use the same targeted `pnpm --dir front-end test --watch=false --include ...` commands without the unsupported `--reporter` flag.
