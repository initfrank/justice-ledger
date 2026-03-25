# M002: Live Supabase truthfulness and verification — Context

**Gathered:** 2026-03-17
**Status:** Ready for planning

## Project Description

This milestone makes the current Witness Ledger loop actually run on the live Supabase project instead of only looking Supabase-ready in code. The point is not a broad product expansion. The point is to make the existing intake → reviewer moderation → public actor record flow truthful about where data is coming from and whether writes/reads are really succeeding.

The user’s emphasis was explicit: false confidence is the main failure. If intake writes, reviewer reads/writes, or public reads are broken, the app should not quietly continue on demo/local data for production paths and make it look like the real database is working. It should either use the live Supabase path or fail visibly.

## Why This Milestone

M001 established the baseline product loop and the repo already contains real Supabase-shaped code in the Angular services:

- `front-end/src/app/intake/data-access/intake.service.ts`
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`

But those paths still allow misleading states because demo/local fallback exists and the real runtime seam can fail on RLS, schema alignment, or PostgREST behavior. The intake bug the user just diagnosed is the clearest example: the report row was being inserted, but the chained `.insert(...).select(...).single()` response failed because the readback hit a stricter RLS boundary than the write. M002 exists to remove that class of ambiguity across the whole loop.

## User-Visible Outcome

### When this milestone is complete, the user can:

- Submit an intake report and know the result reflects the real live Supabase write path.
- Review queued reports, inspect case detail, update moderation state, and persist publication data against live Supabase records.
- Visit public actor list/detail pages that are clearly reading live publication data.
- See explicit source/status truth on relevant surfaces instead of silent demo fallback.

### Entry point / environment

- Entry point: `/intake`, `/dashboard`, `/actores`, `/actores/:slug`
- Environment: browser / local dev against the real Supabase project
- Live dependencies involved: Supabase Auth, Postgres/PostgREST tables and view, current Angular services

## Completion Class

- Contract complete means: the live Supabase write/read paths for intake, reviewer, and public record surfaces exist with real wiring, failure handling, and mechanically checkable proof.
- Integration complete means: one intake can move through reviewer moderation and publication into the public actor pages against the real Supabase-backed loop.
- Operational complete means: production-path silent demo fallback is removed from the main loop and failures expose which live path broke.

## Final Integrated Acceptance

To call this milestone complete, we must prove:

- An anonymous intake submission writes to the live Supabase-backed intake path and returns a truthful success/failure result.
- A reviewer can load the queue and case detail from live Supabase data, persist moderation status updates, and persist publication candidate changes.
- A public visitor can load actor list and actor detail pages from live publication data.
- One real intake can be submitted, moderated, published, and then observed publicly through the assembled live Supabase-backed loop.
- This milestone cannot be considered truly done if any of those paths only appear to work because local/demo fallback is still masking breakage on production paths.

## Risks and Unknowns

- RLS seams may differ across insert, readback, reviewer reads, reviewer writes, and public reads — each path may need distinct policy treatment.
- The repo’s current migration file, the manually applied Supabase project schema/policies, and the Angular service assumptions may not fully match.
- Demo/local fallback currently makes it too easy to misread a broken live path as a healthy one.
- Browser-visible truth signals can become noisy if they are bolted on instead of aligned with the services’ existing telemetry.

## Existing Codebase / Prior Art

- `front-end/src/app/intake/data-access/intake.service.ts` — current intake write path with Supabase insert plus local fallback and telemetry.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — reviewer queue/detail reads plus moderation/publication persistence with Supabase or demo storage branches.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — public publication-candidate reads with current source telemetry.
- `supabase/migrations/20260317_001_m001_core_tables.sql` — current repo-side schema baseline for intake, moderation, publication, and the `intake_report_companions` view.
- `front-end/src/app/core/services/supabase.service.ts` — Supabase client creation and readiness seam used by the app.

> See `.gsd/DECISIONS.md` for all architectural and pattern decisions — it is an append-only register; read it during planning, append to it during execution.

## Relevant Requirements

- R027 — anonymous intake writes persist to live Supabase
- R028 — intake submission returns truthful success/failure based on the real write path
- R029 — reviewer queue reads live Supabase report data
- R030 — reviewer case detail reads live Supabase report, companion, moderation, and publication-candidate data
- R031 — reviewer moderation state changes persist to live Supabase
- R032 — reviewer publication candidate writes persist to live Supabase
- R033 — public actor list reads from live Supabase publication data
- R034 — public actor detail reads from live Supabase publication data
- R035 — production-path demo fallback is disabled for intake, reviewer, and public record flows
- R036 — relevant surfaces expose truthful source/status indicators for live Supabase paths
- R037 — live-path failures are explicit and actionable for operators
- R038 — one real end-to-end intake → moderation → publication proof is captured against live Supabase

## Scope

### In Scope

- intake live-write truthfulness
- reviewer queue/detail live reads
- reviewer moderation/publication live writes
- public actor list/detail live reads
- removal of deceptive production-path demo fallback on the main loop
- operator-meaningful source/status truth signals on relevant surfaces
- named rerunnable proof plus one live walkthrough of the assembled Supabase-backed loop

### Out of Scope / Non-Goals

- broad trust/safety redesign
- backend rewrite away from the current Angular + Supabase app shape
- schema expansion beyond what is needed to make the current live loop truthful
- adding new major product surfaces unrelated to live Supabase correctness

## Technical Constraints

- Reuse the current Angular standalone app and existing service seams rather than redesigning the app architecture.
- Keep the anonymous/public boundary intact; this milestone is about truthfulness of data paths, not broadening public access.
- Preserve bounded public record behavior from M001 while making its read path live-backed.
- Failure messaging should stay generic for reporters/public users while remaining explicit and actionable for operators.

## Integration Points

- Supabase Auth — reviewer authentication and restricted dashboard access
- Supabase PostgREST / RLS — read/write behavior for intake, moderation, and public publication data
- Postgres tables/view — `intake_reports`, `intake_report_confidential_contacts`, `intake_report_evidence`, `reviewer_moderation_records`, `publication_candidates`, `intake_report_companions`
- Angular service telemetry and page surfaces — operator-facing source/status truth

## Open Questions

- How much of the source/status signal should remain visible on public pages versus only on operator-relevant surfaces — current leaning is relevant surfaces, but without making public UX noisy.
- Whether the cleanest intake truth path uses RLS-safe write patterns or a dedicated database function/view seam for post-write confirmation.
- Whether local/dev fallback should be removed entirely or only blocked on the real product loop paths while remaining available for isolated tests.