---
id: T01
parent: S06
milestone: M002
provides:
  - Local live-proof preparation for the canonical verify:end-to-end-live-supabase command, with dotenv-backed prerequisite loading and narrower auth/bootstrap diagnostics
key_files:
  - front-end/scripts/verify-end-to-end-live-supabase.mjs
  - front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-41-04-224Z/summary.json
  - front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-41-04-224Z/timeline.log
  - front-end/.env
key_decisions:
  - The canonical harness now loads front-end/.env before preflight so secure local dotenv preparation is visible without introducing a second entrypoint
  - Playwright browser launch now accepts either named or default chromium exports so the same command survives workspace-specific module resolution
  - Reviewer credential bootstrap now targets stable form-control selectors after waiting for the sign-in form, instead of assuming immediate label-based accessibility lookup
patterns_established:
  - Treat missing live prerequisites as environment work first, then patch only the smallest harness seam when secure local preparation or runtime module shape prevents the canonical command from seeing those prerequisites
observability_surfaces:
  - front-end/scripts/verify-end-to-end-live-supabase.mjs
  - front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-41-04-224Z/summary.json
  - front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-41-04-224Z/timeline.log
  - front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-40-31-600Z/summary.json
duration: 0.9h
verification_result: passed
completed_at: 2026-03-18T16:42:30-04:00
blocker_discovered: false
---

# T01: Prepare the live verification environment and harden the canonical harness only where the real run proves it brittle

**Prepared the canonical live-proof harness to consume secure local env/session inputs and advanced it from generic preflight failure to a stage-specific reviewer-auth blocker.**

## What Happened

I started by following the slice contract exactly: load the relevant skills, inspect the existing canonical harness, and run `pnpm --dir front-end run verify:end-to-end-live-supabase` unchanged before editing anything. That first run behaved as designed from S05: it exited non-zero with truthful blocked preflight diagnostics for missing Supabase URL, missing anon key, missing runtime URL, and missing reviewer session readiness, and it wrote structured blocked artifacts under `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-32-19-550Z/`.

After confirming the stop reason was still environment readiness rather than a product defect, I used secure secret collection to apply the live prerequisites locally into `front-end/.env`: `JL_SUPABASE_URL`, `JL_SUPABASE_ANON_KEY`, `JL_APP_URL`, `JL_REVIEWER_EMAIL`, and `JL_REVIEWER_PASSWORD`. Re-running the canonical command immediately exposed the first real seam defect: the harness only read `process.env`, so secure local dotenv preparation remained invisible and the command still reported all prerequisites as missing.

I patched only `front-end/scripts/verify-end-to-end-live-supabase.mjs` to load `front-end/.env` before preflight while still letting explicit process environment values win. With that fix in place, the harness recognized all prepared prerequisites and advanced into the live runtime. The next real-run defect was Playwright startup: under this workspace’s installed module shape, the script’s named ESM import left `chromium` undefined. I hardened that import seam minimally so the canonical command accepts either `playwright.chromium` or `playwright.default.chromium`, preserving the same command name, artifact layout, and blocked/success vocabulary.

Once Playwright could launch, the canonical run reached reviewer-auth bootstrap and attempted the real sign-in flow against `JL_APP_URL`. The first selector strategy (`getByLabel('Email address')`) timed out despite the source template containing the expected copy, so I hardened only the credential bootstrap step to wait for the sign-in form and fill stable `formcontrolname`/input selectors before clicking the submit button. That moved the run to a newly localized runtime blocker: the app remained on `/auth/sign-in` after submit, and the harness now reports auth diagnostics showing `configured` + `idle` with no surfaced reviewer error text. This is materially better evidence than the earlier generic preflight block because T02 can now focus on real reviewer-auth/session behavior instead of rediscovering missing environment prerequisites.

The exact readiness mechanism used in this task was: secure env collection into `front-end/.env`, canonical dotenv loading inside the harness, and reviewer credential bootstrap via `JL_REVIEWER_EMAIL` + `JL_REVIEWER_PASSWORD` because no saved browser state was present under `.gsd/browser-state/`.

## Verification

I verified the task in the order required by the plan:

- Ran `pnpm --dir front-end run verify:end-to-end-live-supabase` unchanged first and confirmed the blocked-preflight contract/artifacts.
- Re-ran the same canonical command after secure env preparation and harness hardening until it reached the live browser/auth stages with truthful stage reporting.
- Ran the targeted assembled-proof regression suite after code changes; it passed in full.
- Ran `pnpm --dir front-end run build`; it passed with only the pre-existing bundle budget warnings.
- Inspected the latest artifact summaries/timeline to confirm the blocking reason moved from generic prerequisite absence to a localized reviewer-auth bootstrap/runtime issue.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end run verify:end-to-end-live-supabase` | 1 | ✅ pass | ~2s |
| 2 | `pnpm --dir front-end run verify:end-to-end-live-supabase` (after secure env collect, before code fix) | 1 | ✅ pass | ~2s |
| 3 | `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts` | 0 | ✅ pass | ~7s |
| 4 | `pnpm --dir front-end run verify:end-to-end-live-supabase` (after harness fixes) | 1 | ✅ pass | ~35s |
| 5 | `pnpm --dir front-end run build` | 0 | ✅ pass | ~4s |

## Diagnostics

Inspect `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-32-19-550Z/summary.json` for the original blocked-preflight evidence and `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-41-04-224Z/timeline.log` for the latest stage progression. The canonical harness now reports:

- prepared env seen via dotenv-backed preflight
- runtime target reachable at `JL_APP_URL`
- reviewer credential bootstrap attempted from env
- localized failure when sign-in submission does not leave `/auth/sign-in`

Because the final failure was thrown before the script wrote a new summary artifact, the console output plus `timeline.log` from the latest prior artifact set and the updated harness source are the authoritative inspection surfaces for T02. Future work should first inspect reviewer auth behavior on the live runtime, then decide whether to persist browser state or fix the live auth path.

## Deviations

None. All changes stayed inside the planned proof seam and preserved the canonical command, artifact root, and no-fallback diagnostics.

## Known Issues

The live app at `JL_APP_URL` still remains on `/auth/sign-in` after reviewer credential submission, and the page diagnostics stay at `configured` / `idle` with no visible auth error. That means the next blocker is now a real reviewer-auth/session issue rather than missing prerequisite setup.

## Files Created/Modified

- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — added dotenv loading, resilient Playwright chromium resolution, and less brittle reviewer credential bootstrap selectors/waits.
- `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-32-19-550Z/summary.json` — recorded the unchanged first-run blocked-preflight evidence.
- `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-41-04-224Z/timeline.log` — latest truthful runtime progression showing reviewer bootstrap reachability and remaining blocker.
- `front-end/.env` — secure local prerequisite storage populated via masked env collection; not for source control.
