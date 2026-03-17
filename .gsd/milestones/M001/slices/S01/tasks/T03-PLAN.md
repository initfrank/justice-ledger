---
estimated_steps: 5
estimated_files: 8
---

# T03: Implement Spanish-first structured intake submission with token issuance on the restored app

**Slice:** S01 — Anonymous intake foundation
**Milestone:** M001

## Description

After T02 restores the real application source and identifies the concrete seams, this task delivers the actual anonymous intake flow. It creates a calm Spanish-first experience that captures structured incident data plus a narrative, persists the submission through the real app data path, and returns a private case token created at submission time.

Load the `frontend-design` skill before implementing the public intake page so the Spanish-first experience feels deliberate, serious, and non-generic while remaining accessible.

## Steps

1. Inspect the restored app structure from T02 and identify the real intake component, model, and persistence seams to extend.
2. Build the anonymous intake form with structured incident fields and a freeform narrative, keeping labels, helper text, validation, and success copy Spanish-first.
3. Wire the submission flow to the real backend/persistence path and generate a private case token during report creation rather than as a later step.
4. Persist and return the token in a shape future slices can use for follow-up continuity, then show it in a clear success state that tells the reporter to save it privately.
5. Add or extend focused automated coverage for the payload shape and token issuance behavior.

## Must-Haves

- [ ] Intake captures structured incident fields plus a narrative, satisfying the S01 contract.
- [ ] Public/reporter-facing copy is Spanish-first and serious in tone.
- [ ] Submission creates and returns a private case token without requiring a normal public account.

## Verification

- Named automated intake contract test covering structured payload handling and returned token.
- Live app check: open the public intake page without login, submit a report, and observe a Spanish-first success state containing the private token.

## Observability Impact

- Signals added/changed: submission success/failure state, validation errors, and token issuance result.
- How a future agent inspects this: intake form UI, submission service response, persistence row/record shape, and targeted intake tests.
- Failure state exposed: validation rejection, write failure, missing token, or accidental auth dependency during submission.

## Inputs

- Restored route/auth/persistence seams from T02 — provide the concrete files to extend.
- T01 summary — preserves the boundary constraint that S01 must use the real app rather than an invented scaffold.

## Expected Output

- `front-end/src/app/intake/*` or discovered equivalent — public Spanish-first intake UI and success state.
- Persistence/model files under `front-end/src/app/...` and `supabase/*` or discovered equivalents — report creation contract with token issuance.
