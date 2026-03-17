---
estimated_steps: 5
estimated_files: 4
---

# T03: Capture live browser proof and close S05 milestone artifacts

**Slice:** S05 — End-to-end publication proof
**Milestone:** M001

## Description

Perform the real runtime walkthrough that turns the automated proof into milestone-closeout evidence, then update the milestone artifacts so S05 and its owned requirements are documented as execution-backed. This task crosses runtime and metadata boundaries; preserve the distinction between the real anonymous dashboard redirect and any temporary browser-only reviewer shim required because checked-in Supabase credentials are placeholders.

## Steps

1. Start the Angular app, clear `justice-ledger.intake-reports`, `justice-ledger.intake-report-companions`, `justice-ledger.reviewer-moderation`, and `justice-ledger.publication-candidates`, and use the browser to submit a real Spanish-first intake report through `/intake`, recording the issued JL token and the resulting storage writes.
2. Prove `/dashboard` still redirects an anonymous visitor to `/auth/sign-in`, then apply the already-documented browser-only reviewer shim only if needed to continue the local demo proof; use `/dashboard/cases/:caseToken` to save moderation/publication state for the submitted case and record the resulting reviewer/publication storage transitions.
3. Visit `/actores` and `/actores/:slug` for the published actor record, assert visible actor name/city/status/summary content, and explicitly confirm the public DOM omits confidential contact text, evidence strings, phone/address/family clues, and reviewer-only action text.
4. Write `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md` with the automated + live verification evidence, then update `.gsd/REQUIREMENTS.md` so R015 and R016 move from active/mapped to validated with concrete proof text; update any supported active requirement entries only if the assembled proof materially validates them.
5. Mark S05 complete in `.gsd/milestones/M001/M001-ROADMAP.md`, refresh `.gsd/STATE.md` to the next post-planning state, and ensure the recorded evidence makes the milestone’s end-to-end definition of done true.

## Must-Haves

- [ ] The live walkthrough documents both the anonymous auth boundary and the full assembled record chain into the public actor surface.
- [ ] Metadata updates happen only after real runtime proof is captured and include concrete validation evidence for R015 and R016.

## Verification

- Browser assertions/log checks confirm the intake success token, anonymous dashboard redirect, reviewer publication success, public actor visibility, and absence of banned/confidential strings.
- Updated files `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md`, `.gsd/REQUIREMENTS.md`, `.gsd/milestones/M001/M001-ROADMAP.md`, and `.gsd/STATE.md` accurately reflect the completed proof.

## Observability Impact

- Signals added/changed: milestone closeout evidence for the four demo storage keys, route-level browser checkpoints, and requirement validation text.
- How a future agent inspects this: read `S05-SUMMARY.md`, inspect the updated requirement entries for R015/R016, and reproduce the browser walkthrough against the same local storage keys and routes.
- Failure state exposed: whether the live issue is anonymous access, reviewer publication, public rendering, or redaction leakage.

## Inputs

- `front-end/src/app/end-to-end-publication-proof.spec.ts` — automated path that the live walkthrough should mirror.
- `.gsd/REQUIREMENTS.md` — R015 and R016 are currently active and mapped; this task owns their validation updates.
- `.gsd/milestones/M001/M001-ROADMAP.md` — S05 remains unchecked until runtime proof is documented.
- Forward intelligence from S03/S04: checked-in Supabase credentials are placeholders, so preserve the documented browser-only reviewer shim distinction and keep the public read boundary anchored to `justice-ledger.publication-candidates`.

## Expected Output

- `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md` — execution-backed slice closeout with automated and live proof details.
- `.gsd/REQUIREMENTS.md` — R015 and R016 validated with concrete end-to-end evidence.
- `.gsd/milestones/M001/M001-ROADMAP.md` — S05 marked complete.
- `.gsd/STATE.md` — planning state advanced to reflect completed S05 planning/closeout readiness.
