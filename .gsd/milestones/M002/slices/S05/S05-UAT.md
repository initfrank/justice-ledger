# S05: End-to-end Supabase proof and failure visibility — UAT

**Milestone:** M002
**Written:** 2026-03-18

## UAT Type

- UAT mode: mixed
- Why this mode is sufficient: S05 combines automated assembled-contract proof with a live-runtime walkthrough harness and operator-facing artifact output. The slice is only trustworthy if both the browser-facing flow and the blocked/no-fallback diagnostics are understandable and rerunnable.

## Preconditions

- Install dependencies for `front-end/` and ensure `pnpm` works in this workspace.
- For blocked-path UAT, do **not** provide the live prerequisites (`JL_SUPABASE_URL`/`SUPABASE_URL`, `JL_SUPABASE_ANON_KEY`/`SUPABASE_ANON_KEY`, `JL_APP_URL`/`APP_URL`/`E2E_BASE_URL`, reviewer session state or credentials).
- For success-path UAT, provide:
  - live Supabase URL and anon key via environment variables
  - a reachable app URL for the real running frontend
  - reviewer-authenticated browser state via `JL_REVIEWER_STATE` or `REVIEWER_SESSION_STATE`, saved state under `.gsd/browser-state/`, or reviewer credential env vars accepted by the harness
- If using a local app runtime for the success path, make sure the frontend can start successfully from `front-end/`.

## Smoke Test

Run `pnpm --dir front-end run verify:end-to-end-live-supabase`.

- If prerequisites are missing, the command should fail fast with explicit blocked reasons, a named `blockingPhase`, and an artifact directory path.
- If prerequisites are present, the command should continue into the live walkthrough rather than stopping at generic setup failure.

## Test Cases

### 1. Blocked assembled proof reports truthful prerequisites and no fallback

1. Clear or omit the required live environment/session prerequisites.
2. Run `pnpm --dir front-end run verify:end-to-end-live-supabase`.
3. Observe the console output for the named proof stages and readiness surface.
4. Confirm the command reports blocked items for each missing prerequisite instead of claiming success.
5. Open the artifact directory printed by the command under `front-end/.artifacts/verify-end-to-end-live-supabase/`.
6. Inspect `summary.json`, `timeline.log`, and `blocked.json`.
7. **Expected:** The command exits non-zero, names the blocked phases (for example `supabase-readiness`, `runtime-target`, `reviewer-auth-session`), states that no demo/local fallback was used or implied, and writes structured blocked artifacts that match the console output.

### 2. Automated assembled proof still passes for success-path and blocked-path contracts

1. Run `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`.
2. Watch for the `end-to-end-publication-proof.spec.ts` suite and confirm it executes both blocked and assembled-success expectations.
3. **Expected:** The targeted test run passes, proving that intake, reviewer, persistence, and public-route observability still share one assembled telemetry contract and that no-fallback blocked behavior remains enforced.

### 3. Live walkthrough drives the real route chain when prerequisites are ready

1. Export the real Supabase URL and anon key and point the harness to a running app URL.
2. Provide reviewer session readiness using one of the accepted mechanisms (`JL_REVIEWER_STATE`, `REVIEWER_SESSION_STATE`, saved browser state, or reviewer credentials env vars).
3. Run `pnpm --dir front-end run verify:end-to-end-live-supabase`.
4. Let the harness complete the route sequence `/intake` → reviewer queue → reviewer case detail → moderation/publication save → `/actores` → `/actores/:slug`.
5. Open the generated artifact directory for that run.
6. Inspect the summary/timeline plus any Playwright trace or screenshots.
7. **Expected:** The harness completes the route chain without silent fallback, captures stage-by-stage evidence using the existing observability cards, and writes success artifacts showing live-source status for intake, reviewer, persistence, and public list/detail surfaces.

### 4. Build stays healthy after enabling the canonical proof surface

1. Run `pnpm --dir front-end run build`.
2. Review the output for build completion and any warnings.
3. **Expected:** The build succeeds. Existing bundle budget warnings may still appear, but there should be no new build failure introduced by the S05 proof harness or assembled spec changes.

## Edge Cases

### Missing reviewer session only

1. Provide the Supabase URL/key and runtime URL, but omit reviewer session state/credentials.
2. Run `pnpm --dir front-end run verify:end-to-end-live-supabase`.
3. **Expected:** The command blocks specifically at `reviewer-auth-session`, explains how to satisfy reviewer readiness, and still states that no demo/local fallback was used or implied.

### Runtime target missing while Supabase config exists

1. Provide the Supabase URL and anon key but omit `JL_APP_URL`, `APP_URL`, and `E2E_BASE_URL`.
2. Run `pnpm --dir front-end run verify:end-to-end-live-supabase`.
3. **Expected:** The command blocks at `runtime-target` with actionable next-step guidance rather than attempting a vague or default navigation target.

### Artifact review after blocked run

1. Trigger a blocked run intentionally.
2. Open the latest timestamped directory in `front-end/.artifacts/verify-end-to-end-live-supabase/`.
3. Compare the `blocked.json` entries to the command-line output.
4. **Expected:** The artifact data matches the printed blocked reasons and preserves the proof state in structured form for downstream review.

## Failure Signals

- `verify:end-to-end-live-supabase` claims success or continues without required prerequisites.
- The harness falls back to demo/local data or omits the explicit “no fallback used or implied” message on blocked runs.
- No artifact directory is written for a blocked or successful run.
- `end-to-end-publication-proof.spec.ts` fails on missing telemetry fields like `fallbackDisabled`, `blockingPhase`, `completedPhases`, `writeStatus`, `readbackStatus`, `liveReadStatus`, `liveWriteStatus`, `source`, or `lastAction`.
- The build fails for reasons introduced by the S05 harness/spec work.

## Not Proven By This UAT

- This UAT does not itself supply live secrets, runtime hosting, or reviewer credentials; a full success-path walkthrough still depends on those external prerequisites being present.
- This UAT does not prove broader post-M002 trust-and-safety redesign, schema expansion, or platform rewrites deferred to later milestones.

## Notes for Tester

Use the canonical command first. If it blocks, treat that as part of the product proof, not just setup friction: S05 is specifically intended to make blocked live prerequisites visible instead of hiding them behind demo/local behavior.

When reviewing artifacts, prefer `summary.json` and `timeline.log` before digging into screenshots or trace files. They provide the quickest trustworthy answer about which stage succeeded or blocked and why.

Build warnings about bundle budgets are pre-existing and should not be mistaken for S05 regressions unless they change materially or convert into hard failures.
