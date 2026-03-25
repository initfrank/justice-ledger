---
estimated_steps: 5
estimated_files: 6
---

# T01: Add an assembled route proof for intake-to-publication flow

**Slice:** S05 — End-to-end publication proof
**Milestone:** M001

## Description

Build the slice’s primary mechanical proof: a dedicated Angular routed spec that exercises the real M001 chain from anonymous intake through reviewer publication to anonymous public actor display using the existing demo/localStorage seams. Load the `test` skill before execution and follow the project’s existing RouterTestingHarness/Karma patterns instead of inventing a new framework.

## Steps

1. Read the current route-level proof patterns in `front-end/src/app/intake/intake-flow.spec.ts` and `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`, plus the reviewer workflow seam in `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` and `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, to copy stable setup and avoid the known flaky component-cast pattern from `reviewer-workflow.spec.ts`.
2. Create `front-end/src/app/end-to-end-publication-proof.spec.ts` that starts from empty demo storage, submits a report through the real `/intake` route, captures the issued `JL-...` token, and asserts intake core rows land in `justice-ledger.intake-reports` while confidential/evidence data lands only in `justice-ledger.intake-report-companions`.
3. Continue the same spec through the reviewer case route for that token, drive the real moderation/publication UI or service-backed page interactions safely, and assert `justice-ledger.reviewer-moderation` plus `justice-ledger.publication-candidates` gain the expected bounded publication state without bypassing `savePublicationCandidate()`.
4. Finish the spec by loading `/actores` and `/actores/:slug`, asserting the new actor record is visible with Spanish status labels and bounded summary fields, and proving confidential/reviewer-only strings are absent from the public route output.
5. Add `test:end-to-end-publication-proof` to `front-end/package.json`, run `cd front-end && pnpm run test:end-to-end-publication-proof`, and iterate until the new proof is stable.

## Must-Haves

- [ ] The spec proves the ordered record chain across all four demo storage keys instead of seeding `justice-ledger.publication-candidates` up front.
- [ ] The public assertions depend only on the publication-candidate handoff and fail if confidential or reviewer-only content appears on `/actores`.

## Verification

- `cd front-end && pnpm run test:end-to-end-publication-proof`
- Test output shows the new routed spec passes in the milestone worktree without relying on the broken `reviewer-workflow.spec.ts` harness assumption.

## Observability Impact

- Signals added/changed: a new rerunnable assembled proof over `justice-ledger.intake-reports`, `justice-ledger.intake-report-companions`, `justice-ledger.reviewer-moderation`, and `justice-ledger.publication-candidates`.
- How a future agent inspects this: run `cd front-end && pnpm run test:end-to-end-publication-proof` and inspect the failing stage/assertion in `front-end/src/app/end-to-end-publication-proof.spec.ts`.
- Failure state exposed: whether the break happened at intake persistence, reviewer moderation/publication, public route resolution, or redaction leakage.

## Inputs

- `front-end/src/app/intake/intake-flow.spec.ts` — existing anonymous route-testing pattern and storage assertions.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — public-route assertion pattern and anonymous-access guardrail.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — canonical publication-candidate handoff to preserve.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — real reviewer case workflow seam to drive.
- Research warning: do not reuse the flaky `navigateByUrl()` component-instance cast pattern from `reviewer-workflow.spec.ts`; interact through routed DOM or otherwise obtain the component safely.

## Expected Output

- `front-end/src/app/end-to-end-publication-proof.spec.ts` — passing assembled-route proof for `/intake` → reviewer case workflow → `/actores`.
- `front-end/package.json` — stable `test:end-to-end-publication-proof` script.
