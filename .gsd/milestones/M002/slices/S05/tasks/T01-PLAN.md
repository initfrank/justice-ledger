---
estimated_steps: 5
estimated_files: 4
---

# T01: Add the named end-to-end verification command and live preflight harness

**Slice:** S05 — End-to-end Supabase proof and failure visibility
**Milestone:** M002

## Description

Create the canonical S05 verification entrypoint so executors and future agents have one named command for the assembled live proof. This task should not implement a second product status model. It should add a preflight/harness layer that reuses the existing intake, reviewer, and public truthfulness vocabulary, checks whether the live Supabase-backed path is actually runnable, and fails clearly when the environment or reviewer session is missing. Relevant installed skills: `test` for matching existing verification-script/test conventions, and `agent-browser` only if you need to shape the harness around future browser-driven execution.

## Steps

1. Read `front-end/package.json` and `front-end/scripts/verify-intake-live-supabase.mjs` to mirror the existing named-verification pattern instead of inventing a new command shape.
2. Add `verify:end-to-end-live-supabase` to `front-end/package.json` and create `front-end/scripts/verify-end-to-end-live-supabase.mjs` as the slice-owned entrypoint.
3. In the new script, preflight the conditions needed for the assembled live proof: Supabase URL/key presence, any required app/runtime URL, and the reviewer-session/auth prerequisite if the walkthrough depends on authenticated reviewer routes. Report missing prerequisites as explicit blocked reasons, not generic failure.
4. Keep diagnostics operator-actionable but redacted: mention missing key names, session/state prerequisites, and next-step guidance without printing secret values or confidential data.
5. Document the proof stages the command is responsible for (`/intake` submission, reviewer queue/detail visibility, moderation/publication persistence, `/actores` and `/actores/:slug` visibility) so later tasks can plug live execution into a stable command contract.

## Must-Haves

- [ ] `front-end/package.json` exposes `verify:end-to-end-live-supabase` as the canonical S05 command.
- [ ] `front-end/scripts/verify-end-to-end-live-supabase.mjs` fails fast when live prerequisites are missing and reports explicit blocked reasons.
- [ ] The script reuses existing truthfulness language and does not introduce demo/local fallback or a parallel observability vocabulary.

## Verification

- `pnpm --dir front-end run verify:end-to-end-live-supabase`
- Confirm the command either reports a ready-to-run assembled proof surface or exits non-zero with blocked reasons tied to env/session prerequisites.

## Observability Impact

- Signals added/changed: named end-to-end verification status output for live readiness and blocked preflight reasons.
- How a future agent inspects this: run `pnpm --dir front-end run verify:end-to-end-live-supabase` and read the script’s staged readiness output.
- Failure state exposed: missing live config, missing reviewer-auth/session readiness, or missing runtime target becomes explicit before the walkthrough starts.

## Inputs

- `front-end/package.json` — existing named verification commands and script conventions.
- `front-end/scripts/verify-intake-live-supabase.mjs` — S01 precedent for live preflight messaging and no-fallback posture.
- `front-end/src/app/core/services/supabase.service.ts` — authoritative readiness contract for whether a Supabase client can exist.
- `.gsd/milestones/M002/slices/S05/S05-PLAN.md` — slice-level proof bar and verification requirements.

## Expected Output

- `front-end/package.json` — new `verify:end-to-end-live-supabase` script entry.
- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — canonical S05 preflight/harness entrypoint with staged readiness checks and redacted diagnostics.
