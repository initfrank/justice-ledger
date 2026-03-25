---
id: T01
parent: S05
milestone: M002
provides:
  - Canonical S05 verification command with explicit live preflight and blocked prerequisite diagnostics
key_files:
  - front-end/package.json
  - front-end/scripts/verify-end-to-end-live-supabase.mjs
  - .gsd/milestones/M002/slices/S05/S05-PLAN.md
key_decisions:
  - Reused the existing live-vs-blocked truthfulness vocabulary and blockingPhase-style diagnostics instead of adding a parallel status model for the assembled proof harness
patterns_established:
  - Named verification scripts should emit staged readiness, redact secrets, and fail fast with actionable blocked reasons before any browser walkthrough begins
observability_surfaces:
  - front-end/scripts/verify-end-to-end-live-supabase.mjs
  - .gsd/milestones/M002/slices/S05/S05-PLAN.md
duration: 1h
verification_result: passed
completed_at: 2026-03-18T12:34:10-04:00
blocker_discovered: false
---

# T01: Add the named end-to-end verification command and live preflight harness

**Added the canonical S05 live-proof command and a redacted preflight harness that blocks clearly on missing Supabase, runtime, and reviewer-session prerequisites.**

## What Happened

I mirrored the existing `verify:intake-live-supabase` command pattern in `front-end/package.json` and added `verify:end-to-end-live-supabase` as the slice-owned entrypoint. I then created `front-end/scripts/verify-end-to-end-live-supabase.mjs` to document the assembled proof stages (`/intake` submission, reviewer queue/detail, moderation/publication persistence, `/actores`, and `/actores/:slug`) and to preflight the live prerequisites required to run that flow.

The script checks for Supabase URL/key readiness, a required runtime target URL, and reviewer-auth/session readiness via either an explicit state file, saved browser state under `.gsd/browser-state/`, or reviewer credential env vars. When prerequisites are missing it exits non-zero with explicit `blockingPhase`-style reasons and next steps, while keeping diagnostics structural and redacted. It does not print secret values and it explicitly restates that no demo/local fallback was used or implied.

I also updated `.gsd/milestones/M002/slices/S05/S05-PLAN.md` to add an explicit failure-path verification step, satisfying the plan’s pre-flight observability gap note.

## Verification

I ran the canonical command directly with the current environment. It exited non-zero as expected and reported inspectable blocked reasons for missing Supabase URL, missing Supabase anon key, missing runtime target URL, and missing reviewer session readiness. That confirms the harness fails fast and surfaces actionable blocked reasons instead of generic failure or silent fallback.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir front-end run verify:end-to-end-live-supabase` | 1 | ✅ pass | ~1s |

## Diagnostics

Run `pnpm --dir front-end run verify:end-to-end-live-supabase` from `front-end/` to inspect the assembled proof preflight. The script prints the proof stages, route flow, readiness surface, and any blocked reasons with `blockingPhase`, `reason`, and `next-step` guidance. Missing reviewer readiness is satisfied by either `JL_REVIEWER_STATE`/`REVIEWER_SESSION_STATE`, saved browser state in `.gsd/browser-state/`, or reviewer credential env vars.

## Deviations

None.

## Known Issues

The command currently performs only preflight/harness readiness and does not yet execute the live browser walkthrough; that is planned for T03.

## Files Created/Modified

- `front-end/package.json` — added the canonical `verify:end-to-end-live-supabase` script entry.
- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — added the S05 preflight harness with staged proof documentation and explicit blocked prerequisite diagnostics.
- `.gsd/milestones/M002/slices/S05/S05-PLAN.md` — added an explicit failure-path verification step and marked T01 complete.
