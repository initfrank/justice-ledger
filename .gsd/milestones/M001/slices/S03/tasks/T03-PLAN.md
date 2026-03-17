---
estimated_steps: 5
estimated_files: 4
---

# T03: Prove the authenticated reviewer workflow and preserve route boundaries

**Slice:** S03 — Reviewer moderation workflow
**Milestone:** M001

## Description

Lock the slice with route-level proof. This task must demonstrate the real dashboard router behavior for both anonymous and authenticated sessions while asserting the reviewer UI actually exposes the moderation states and separated sensitive sections introduced in T01/T02. Relevant installed skill: `test` (`C:/Users/fafv5/.gsd/agent/skills/test/SKILL.md`) — follow existing Angular/Karma + `RouterTestingHarness` patterns from `intake-flow.spec.ts`.

## Steps

1. Read the existing `front-end/src/app/intake/intake-flow.spec.ts` pattern and create `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` using the same Angular/Karma conventions, stubbing auth state instead of weakening the real route guard.
2. Add an anonymous-session assertion that navigating to `/dashboard` still redirects to `/auth/sign-in`, preserving S01’s public/restricted boundary contract.
3. Add authenticated-session assertions that the dashboard landing route renders the moderation queue, visible explicit status labels, and navigation into a case detail route backed by deterministic service fixtures or stubs.
4. Assert that case detail renders report-core separately from confidential contact and evidence sections and that moderation actions update visible UI state or summary fields in the routed experience.
5. Wire this proof into the named test command(s), then rerun both the new reviewer workflow proof and the existing `test:intake-flow` regression proof.

## Must-Haves

- [ ] Route-level proof covers both anonymous redirect and authenticated reviewer moderation behavior.
- [ ] Assertions exercise visible status distinctions and separated confidential/evidence sections, not just service internals.

## Verification

- `pnpm --dir ./front-end test:reviewer-moderation`
- `pnpm --dir ./front-end test:intake-flow`

## Observability Impact

- Signals added/changed: route-level failures now pinpoint auth redirect regressions, missing queue/detail rendering, or missing status/action UI.
- How a future agent inspects this: rerun the named test commands and inspect the failing spec descriptions to localize routing versus service versus template regressions quickly.
- Failure state exposed: anonymous access regressions or missing reviewer UI sections become durable automated failures instead of manual-only discoveries.

## Inputs

- `front-end/src/app/intake/intake-flow.spec.ts` — authoritative RouterTestingHarness pattern already trusted by S01/S02.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — T01 moderation seam to stub or fixture.
- `front-end/src/app/features/dashboard/pages/home/home.component.*` and `pages/case-detail/*` — T02 routed UI surfaces whose visible behavior must be asserted.
- S01/S02 forward intelligence: `test:intake-flow` must remain green as the canonical public/restricted boundary proof.

## Expected Output

- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — route-level reviewer moderation proof using Angular/Karma patterns already established in the codebase.
- `front-end/package.json` — stable named command wiring if the reviewer route proof needs explicit inclusion.
- Any minimal test-facing hooks in queue/detail components needed to keep assertions stable without altering user behavior.
