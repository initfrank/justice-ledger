---
estimated_steps: 5
estimated_files: 5
---

# T01: Add reviewer moderation domain, persistence, and focused service proof

**Slice:** S03 — Reviewer moderation workflow
**Milestone:** M001

## Description

Build the typed moderation backbone before changing dashboard UI. This task should give later executors one authoritative seam for reviewer queue/detail data, explicit workflow states, and publication-candidate preparation while preserving the S02 storage split between report-core records and confidential companions. Relevant installed skill: `test` (`C:/Users/fafv5/.gsd/agent/skills/test/SKILL.md`) for matching Angular/Karma spec patterns and codifying the focused proof.

## Steps

1. Inspect the existing Angular/Karma test conventions in `front-end/package.json` and nearby intake specs, then create reviewer moderation models covering queue status labels, moderation records, composed reviewer case views, and bounded publication candidates linked by report id / `JL-...` token lineage.
2. Implement `reviewer-moderation.service.ts` under dashboard data-access so it can load report-core records from the existing intake path and confidential contact/evidence from the S02 companion path as separate concerns in demo mode, while preserving a clean seam for configured-mode reads/writes if Supabase is available.
3. Add distinct moderation persistence keys / storage paths for moderation metadata and publication candidates instead of mutating the intake core record or companion records; include explicit state transitions such as new intake, under review, corroboration needed, ready for publication, published, and withheld/removed.
4. Write `reviewer-moderation.service.spec.ts` to prove composed reviewer cases preserve core-versus-companion separation, status transitions persist correctly, and publication-candidate persistence excludes banned public details like phone numbers, addresses, family details, reporter clues, and witness identity.
5. Add a named package script such as `test:reviewer-moderation` so future agents can rerun this slice proof without reconstructing Angular CLI flags.

## Must-Haves

- [ ] Reviewer moderation data is modeled and persisted separately from intake report-core and companion records.
- [ ] Focused service proof asserts separate loading of report-core versus confidential/evidence data plus explicit moderation transitions and bounded publication-candidate storage.

## Verification

- `pnpm --dir ./front-end test:reviewer-moderation`
- Spec assertions demonstrate the latest intake core record does not gain confidential companion fields or moderation-only publication summary fields after reviewer actions.

## Observability Impact

- Signals added/changed: reviewer moderation service state for queue loading, selected case composition, current moderation status, publication readiness, and action result/error.
- How a future agent inspects this: rerun `pnpm --dir ./front-end test:reviewer-moderation` and inspect the demo localStorage moderation/publication keys alongside the existing intake keys.
- Failure state exposed: failing status transitions, malformed composed case shapes, or banned-field leakage become visible through focused spec assertions instead of only browser behavior.

## Inputs

- `front-end/src/app/intake/models/intake-report.model.ts` — authoritative report-core and companion record contract from S01/S02.
- `front-end/src/app/intake/data-access/intake.service.ts` — existing demo/configured persistence seam and stable demo storage constants the moderation service must consume rather than duplicate.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — strongest local example of how this project structures focused Angular service tests around storage boundaries.
- S02 forward intelligence: treat report-core and companion objects as two related records and preserve token lineage as the glue for reviewer retrieval.

## Expected Output

- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — typed reviewer moderation domain and bounded publication-candidate interfaces.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — queue/detail retrieval and moderation action seam using separate persistence paths.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — passing focused proof for storage boundaries, explicit states, and publication-candidate redaction constraints.
- `front-end/package.json` — named rerunnable test command for reviewer moderation proof.
