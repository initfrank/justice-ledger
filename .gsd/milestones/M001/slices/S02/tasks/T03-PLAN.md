---
estimated_steps: 4
estimated_files: 3
---

# T03: Refresh route-level proof and demo-mode separation verification

**Slice:** S02 — Sensitive submission data and evidence handling
**Milestone:** M001

## Description

Close the slice with assembled proof on the real route. The canonical S01 router spec must now exercise the richer intake submission, and the active demo-mode runtime must expose the sensitive-data boundary clearly enough that a future agent can verify it without re-deriving storage behavior from code. This task directly supports R003, R005, R012, and preserves the milestone continuity required by R004 and R016.

Relevant installed skill: no special skill required beyond normal Angular/test work; keep any copy/assertions aligned with the Spanish-first UI introduced in earlier tasks.

## Steps

1. Update `front-end/src/app/intake/intake-flow.spec.ts` so the real `/intake` route can submit confidential contact details and evidence/material inputs while preserving S01’s anonymous-access and dashboard-auth-redirect assertions.
2. Ensure the route-level proof still asserts on the visible success state at `.token-card strong` and, where practical, on the presence of the new reviewer-only sections or submission payload behavior.
3. If the current command surface is ambiguous, refine `front-end/package.json` or adjacent test wiring so `pnpm --dir ./front-end test:intake-flow` remains the authoritative rerunnable proof instead of spawning a parallel path.
4. Make demo-mode separation inspectable for live verification by documenting or stabilizing the storage keys/object shape in `IntakeService` or test assertions, then rerun the route-level proof.

## Must-Haves

- [ ] `test:intake-flow` covers confidential contact/evidence submission on the real public route while preserving anonymous access and dashboard redirect behavior.
- [ ] The visible `JL-...` token assertion remains part of the route-level proof.
- [ ] Demo-mode separated persistence can be inspected deterministically during manual verification without guessing where sensitive companion data lives.

## Verification

- `pnpm --dir ./front-end test:intake-flow`
- During local runtime, submit `/intake` with the new fields, confirm `.token-card strong` contains a `JL-...` token, and inspect demo-mode storage to verify the main report record is separate from confidential contact/evidence companion data.

## Observability Impact

- Signals added/changed: route-level proof now covers the richer intake path and anchors manual storage inspection to a deterministic persistence shape.
- How a future agent inspects this: rerun `pnpm --dir ./front-end test:intake-flow`, then inspect the documented localStorage keys/objects after a live submission.
- Failure state exposed: broken route wiring, token regression, or collapsed persistence boundaries become visible in one canonical proof path plus one live inspection path.

## Inputs

- `front-end/src/app/intake/intake-flow.spec.ts` — canonical S01 route/guard proof that must stay authoritative.
- `front-end/src/app/intake/data-access/intake.service.ts` — demo-mode persistence seam from T01 that needs stable inspection surfaces.
- T02 completion summary — the `/intake` page now exposes confidential-contact and evidence inputs on the real route.

## Expected Output

- `front-end/src/app/intake/intake-flow.spec.ts` — route-level integration proof for the enriched anonymous intake flow.
- `front-end/package.json` — preserved or refined named proof command surface if needed.
- `front-end/src/app/intake/data-access/intake.service.ts` — stable, inspectable demo-mode persistence shape used by manual verification.
