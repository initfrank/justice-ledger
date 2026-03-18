---
estimated_steps: 5
estimated_files: 4
---

# T01: Prepare the live verification environment and harden the canonical harness only where the real run proves it brittle

**Slice:** S06 — Successful live end-to-end Supabase walkthrough proof
**Milestone:** M002

## Description

Prepare the local execution environment so the existing canonical command `pnpm --dir front-end run verify:end-to-end-live-supabase` can run against the real app, real Supabase project, and a real reviewer-authenticated session. Load the `agent-browser` skill only if you need extra browser-state preparation outside the harness, and load the `test` skill if code changes are required and you need to match the existing Angular/Karma verification conventions. Start by treating missing env/session prerequisites as environment work, not product bugs. Only if the real run exposes an actual harness/auth/readiness defect should you patch the smallest seam necessary.

## Steps

1. Gather the live prerequisites the harness already supports: Supabase URL/key, runtime URL, and reviewer-auth readiness (saved browser state or reviewer credentials), using secure secret/session handling rather than committed files.
2. Run `pnpm --dir front-end run verify:end-to-end-live-supabase` unchanged first and inspect the latest artifact directory under `front-end/.artifacts/verify-end-to-end-live-supabase/` to identify whether the stop reason is still preflight readiness or a specific runtime stage.
3. If the run reveals a true defect in the proof seam, patch only the narrowest file(s) involved — usually `front-end/scripts/verify-end-to-end-live-supabase.mjs` first, then auth/session seams only if evidence points there — while preserving the same command name, artifact path, and blocked no-fallback diagnostics.
4. Re-run the canonical command until it reliably reaches the live walkthrough with truthful stage reporting; if code changed, run the targeted assembled-proof regression suite to ensure the success and blocked contracts still match the product telemetry vocabulary.
5. Record the exact env/session mechanism used, the latest artifact path, and any remaining setup assumptions in the task summary so T02 can focus on final proof capture rather than rediscovering readiness.

## Must-Haves

- [ ] Use the existing `verify:end-to-end-live-supabase` command as the only live walkthrough entrypoint; do not add a second script, alias, or alternate status vocabulary.
- [ ] Run the harness unchanged before editing code so environment-readiness blockers are not mistaken for implementation defects.
- [ ] Keep any fixes minimal and limited to the real proof seam (`verify-end-to-end-live-supabase.mjs`, auth readiness, or selector/session brittleness) with no fallback reintroduction.
- [ ] Preserve structured artifacts and explicit blocked/success diagnostics after any changes.

## Verification

- `pnpm --dir front-end run verify:end-to-end-live-supabase`
- If code changed: `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`

## Observability Impact

- Signals added/changed: potentially updated readiness/session-bootstrap diagnostics or stage markers in the canonical harness only if the real run exposes ambiguity.
- How a future agent inspects this: read the latest `front-end/.artifacts/verify-end-to-end-live-supabase/<timestamp>/summary.json` and `timeline.log`, then inspect any changed auth/harness seam.
- Failure state exposed: the exact blocking phase or brittle step that prevents the live walkthrough from progressing, without losing the existing no-fallback proof output.

## Inputs

- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — authoritative preflight, walkthrough, and artifact-emission seam from S05.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — assembled telemetry contract that must remain aligned if harness-related code changes.
- `.gsd/milestones/M002/slices/S05/S05-UAT.md` — prerequisite checklist and expected blocked vs success behavior for the canonical command.
- `.gsd/milestones/M002/slices/S05/S05-SUMMARY.md` — forward intelligence about why blocked runs are valid evidence and what parts of the harness are fragile.

## Expected Output

- `front-end/.artifacts/verify-end-to-end-live-supabase/<latest>/` — updated artifact directory showing the prepared environment now reaches the real walkthrough or a newly localized stage-specific blocker.
- `front-end/scripts/verify-end-to-end-live-supabase.mjs` and/or narrow auth seam files — only if needed, minimally hardened to support the real run while preserving canonical behavior.
- Task summary notes — exact readiness mechanism, artifact location, and any discovered assumptions handed cleanly to T02.
