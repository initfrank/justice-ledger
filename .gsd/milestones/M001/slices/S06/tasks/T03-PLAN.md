---
estimated_steps: 5
estimated_files: 6
---

# T03: Capture real authenticated reviewer proof and bounded public follow-through

**Slice:** S06 — Authenticated reviewer proof hardening
**Milestone:** M001

## Description

Close the slice by replacing the documented browser-only reviewer continuation with live proof from a real authenticated reviewer session. Run the repaired automated gates, perform explicit browser verification of the guarded sign-in → dashboard → case detail → publication path, and update slice/requirement metadata so R006 and the S06 closeout reflect the real auth proof. Relevant installed skill: `debug-like-expert` if live auth or routed proof diverges from expected behavior during verification.

## Steps

1. Ensure reviewer credentials are available via secure env handling if needed, then run the planned automated gates (`test:reviewer-moderation`, `test:end-to-end-publication-proof`, and `build`) before starting live verification.
2. Start the local app from the worktree, verify anonymous `/dashboard` still redirects to `/auth/sign-in`, and sign in through the shipped `/auth/sign-in` form using real reviewer credentials.
3. In the live browser, assert `/dashboard` queue rendering, open a real case detail route, save a moderation status change, save a bounded publication summary, and capture explicit success/observability signals.
4. Re-check `/actores` and `/actores/:slug` to confirm the public surface still reads bounded publication data only and excludes confidential strings or reviewer-only labels.
5. Write the slice closeout artifacts and metadata updates reflecting the real authenticated proof path, including any remaining operational prerequisites but removing the browser-only shim caveat as the primary evidence path.

## Must-Haves

- [ ] Live proof uses a real authenticated reviewer session through `/auth/sign-in`, not a browser-only session shim.
- [ ] Browser assertions cover anonymous redirect, successful reviewer dashboard access, moderation/publication saves, and preserved public redaction boundaries.
- [ ] Slice artifacts and requirement metadata record the real-auth evidence clearly enough for S07 closeout reconciliation.

## Verification

- `cd front-end && pnpm run test:end-to-end-publication-proof`
- `cd front-end && pnpm run build`
- Recorded live browser assertion set showing anonymous `/dashboard` redirect, successful reviewer sign-in, dashboard/case-detail actions, and bounded `/actores` outputs with no leaked confidential strings.

## Observability Impact

- Signals added/changed: live auth success/error state, reviewer queue/detail feedback banners, `ReviewerModerationService.telemetry`, and browser console/network capture for the closeout walkthrough.
- How a future agent inspects this: S06 summary/assessment docs, browser assertions, and the same `/dashboard`, `/auth/sign-in`, and `/actores` surfaces exercised during proof.
- Failure state exposed: auth rejection, guard failure, missing queue/detail data, failed moderation/publication persistence, or public leakage becomes visible in the recorded proof artifacts.

## Inputs

- `.gsd/milestones/M001/slices/S06/S06-PLAN.md` — slice-level stopping condition and required browser proof.
- Output from T01 — real reviewer auth readiness and explicit sign-in diagnostics.
- Output from T02 — green routed reviewer moderation command.
- `.gsd/REQUIREMENTS.md` — current R006 validation text still references the browser-only continuation caveat.
- S05 summary — prior end-to-end proof and public redaction assertions to preserve while replacing the auth shim.

## Expected Output

- `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md` and `.gsd/milestones/M001/slices/S06/S06-ASSESSMENT.md` — closeout docs capturing the real authenticated reviewer proof.
- `.gsd/REQUIREMENTS.md` and `.gsd/STATE.md` — updated metadata reflecting S06 progress and improved R006 evidence.
- Any minimally necessary test/doc updates — only if needed to record the verified auth-aware proof path.