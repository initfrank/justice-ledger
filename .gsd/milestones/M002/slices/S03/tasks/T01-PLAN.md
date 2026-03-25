---
estimated_steps: 5
estimated_files: 4
---

# T01: Harden the reviewer live-write contract and persistence diagnostics

**Slice:** S03 — Reviewer persistence to live moderation data
**Milestone:** M002

## Description

Refactor the reviewer data-access seam so `ReviewerModerationService` becomes the authoritative source of reviewer live-write truth for moderation-status and publication-candidate persistence. This task must extend the S02 truthfulness pattern from reads into writes: no silent demo/local fallback on the main reviewer save path, explicit phase-by-phase write attribution, partial-failure visibility when one write succeeds and a later one fails, and structured telemetry that downstream UI/tests can trust. Relevant skills for executors: `best-practices` for disciplined error/redaction handling and `vercel-react-best-practices` for keeping state updates reload-driven instead of leaning on misleading optimistic UI.

## Steps

1. Extend `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` so reviewer telemetry/result types include live-write phases and statuses for moderation/publication saves, fallback-disabled state, completed phases, blocking phase, `lastAction`, and operator diagnostic metadata that distinguishes successful writes, blocked writes, and partial write/readback failures.
2. Refactor `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` so `updateModerationStatus()` and `savePublicationCandidate()` use the live Supabase path as the main reviewer write contract, refuse silent demo/local fallback when Supabase is missing or blocked, preserve the publication-candidate row shape S04 expects, and attribute failures across write and readback phases for `reviewer_moderation_records` and `publication_candidates`.
3. Ensure post-write state is proven through the existing live-read seam: after a successful moderation/publication save, a fresh `loadCase()` / `loadQueue()` must reflect the persisted reviewer state rather than only in-memory optimistic updates.
4. Update `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` with service-level assertions for successful live moderation writes, successful live publication writes, missing-config/client blocked writes, partial persistence visibility when one write succeeds and the follow-up write fails, and post-write reload visibility of persisted moderation/publication data.
5. Re-check `front-end/package.json` and keep `pnpm --dir front-end run test:reviewer-moderation` as the named fast gate if any script wiring needs adjustment for the expanded reviewer write proof.

## Must-Haves

- [ ] `ReviewerModerationService` no longer silently serves demo/local persistence on the main reviewer save path when live Supabase is expected.
- [ ] Reviewer telemetry explicitly identifies live write success vs blocked/partial live-write states, including completed phases and the failing dependency phase.
- [ ] Service tests cover successful moderation/publication saves plus blocked-write and partial-persistence failure states, and prove persisted reviewer state survives a fresh load.

## Verification

- `pnpm --dir front-end run test:reviewer-moderation`
- Confirm `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` asserts reviewer live-write source/fallback-disabled/blocking-phase behavior and reload-visible persisted state, not just optimistic local updates.

## Observability Impact

- Signals added/changed: reviewer telemetry fields for live write phases/statuses, fallback-disabled state, completed phases, blocking phase, partial persistence diagnostics, and `lastAction` for moderation/publication saves.
- How a future agent inspects this: service spec expectations plus `ReviewerModerationService.telemetry()` output consumed by case-detail save/reload flows.
- Failure state exposed: explicit per-phase blocked-live-write or partial-persistence state for reviewer moderation/publication saves.

## Inputs

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — S02 live-read seam and telemetry vocabulary to extend consistently into writes.
- `.gsd/milestones/M002/slices/S02/S02-SUMMARY.md` — confirms downstream slices should reuse the reviewer truthfulness contract and existing observability surface rather than inventing ad hoc write-state logic.

## Expected Output

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — richer reviewer telemetry/result contract for live-write truthfulness.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — live-first reviewer write seam with no silent fallback, failure attribution, and reload-stable persistence behavior.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — contract tests proving truthful live save success/failure and post-write reload visibility.
- `front-end/package.json` — stable named reviewer verification command if script wiring needed adjustment.
