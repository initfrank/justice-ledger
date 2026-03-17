---
estimated_steps: 4
estimated_files: 4
---

# T04: Add slice-level proof and handoff diagnostics for the restored anonymous intake flow

**Slice:** S01 — Anonymous intake foundation
**Milestone:** M001

## Description

This task turns the restored and implemented intake flow into durable slice proof. It finalizes automated and runtime verification for the anonymous/public boundary, structured intake contract, Spanish-first success UX, and token issuance so later slices can build on S01 without rediscovering fragile assumptions.

Load the `test` skill if the repository’s test setup needs help finalizing or stabilizing the slice verification.

## Steps

1. Add or finalize a dedicated S01 automated test covering anonymous route access, structured submission contract, Spanish-first success messaging, and visible token issuance.
2. Record the exact project-native commands needed to run the S01 proof in fresh environments.
3. Execute the automated checks and a runtime/browser verification that confirms public access, successful submission, token display, and continued auth protection on restricted routes.
4. Update task output notes with any failure surfaces or observability hooks future slices must preserve when extending intake into evidence handling and moderation.

## Must-Haves

- [ ] S01 has a named, rerunnable automated verification target.
- [ ] Runtime verification proves the real anonymous intake flow works without login and returns a private token.
- [ ] Handoff notes capture the boundary assumptions future slices must not break.

## Verification

- `pnpm --dir front-end test -- --runInBand intake-flow` or the repository’s equivalent named test command.
- Browser/runtime evidence showing anonymous access, successful Spanish-first submission, visible token, and restricted-route auth enforcement.

## Observability Impact

- Signals added/changed: durable slice-level proof for route boundary, submission result, and token issuance.
- How a future agent inspects this: named test file/command, browser verification notes, and task plan handoff guidance.
- Failure state exposed: broken intake route, broken write path, missing token, or regression in restricted-route auth.

## Inputs

- Intake flow implementation from T03 — provides the real feature under test.
- Prior task summaries — identify the exact routing, persistence, and UI seams the verification must exercise.

## Expected Output

- `front-end/src/app/intake/intake-flow.spec.ts` or discovered equivalent — durable automated proof for S01.
- Updated slice task evidence in `.gsd/milestones/M001/slices/S01/tasks/` — clear rerun and diagnosis guidance for downstream executors.
