---
estimated_steps: 4
estimated_files: 5
---

# T02: Repair the routed reviewer moderation proof around the real case-detail surface

**Slice:** S06 — Authenticated reviewer proof hardening
**Milestone:** M001

## Description

Fix the current automated blocker in the reviewer moderation suite by rewriting the brittle routed detail proof to interact with the real routed surface instead of assuming `RouterTestingHarness.navigateByUrl()` returns a component instance with `moderationForm`. Keep the test focused on shipped queue/detail behavior, moderation updates, publication-summary saves, and observability hooks. Relevant installed skill: `debug-like-expert` if the routed spec still fails after the first repair attempt.

## Steps

1. Reproduce the current `test:reviewer-moderation` failure, confirm the exact broken assumption in `reviewer-workflow.spec.ts`, and compare it with the safer routed verification pattern already used in `end-to-end-publication-proof.spec.ts`.
2. Rewrite the failing routed detail test to drive the queue/detail workflow through DOM hooks, injected services, or a safe concrete component handle instead of the invalid child-component cast.
3. Keep assertions anchored to the shipped reviewer UI: queue render, `data-testid` status/feedback/observability hooks, moderation status persistence, and publication-summary save behavior through `ReviewerModerationService`.
4. Re-run the named reviewer moderation script and trim any incidental test fragility introduced during the repair.

## Must-Haves

- [ ] `cd front-end && pnpm run test:reviewer-moderation` passes in this worktree.
- [ ] The routed reviewer proof verifies real queue/detail route behavior rather than a synthetic service-only shortcut.
- [ ] The test asserts visible status/feedback or telemetry hooks so future regressions localize quickly.

## Verification

- `cd front-end && pnpm run test:reviewer-moderation`
- Confirm the repaired spec covers routed queue/detail rendering plus moderation/publication actions using the real shipped DOM/service seams.

## Observability Impact

- Signals added/changed: test assertions on `case-detail-status`, `case-detail-feedback`, `case-detail-observability`, and/or reviewer telemetry.
- How a future agent inspects this: failing Karma output from `test:reviewer-moderation` should point directly to the routed queue/detail phase that regressed.
- Failure state exposed: broken navigation, missing form hooks, failed status save, or failed publication-summary persistence become distinguishable.

## Inputs

- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — current failing routed reviewer proof.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — known safer pattern for routed DOM assertions and canonical service access.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — stable `data-testid` hooks for status, feedback, observability, and save buttons.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — canonical moderation/publication persistence seam.
- S03 and S05 summaries — known failure location and forward-intelligence guidance to replace the brittle component cast.

## Expected Output

- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — repaired routed reviewer proof that no longer depends on the invalid `navigateByUrl()` assumption.
- Any minimally touched reviewer workflow files — only if needed to stabilize the real routed test surface without changing product behavior.