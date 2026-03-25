---
estimated_steps: 5
estimated_files: 7
---

# T01: Add runtime-configurable reviewer auth readiness and sign-in diagnostics

**Slice:** S06 — Authenticated reviewer proof hardening
**Milestone:** M001

## Description

Make the real reviewer login path runnable in this worktree without committing secrets. This task should add a narrow runtime/build configuration seam for Supabase reviewer auth, preserve safe placeholder behavior when credentials are absent, and expose explicit sign-in diagnostics so later browser proof can distinguish missing config, auth failure, and success. Relevant installed skill: `debug-like-expert` for disciplined diagnosis if the auth seam behaves unexpectedly.

## Steps

1. Inspect the current auth configuration flow end-to-end across `environment.ts`, `SupabaseService`, `AuthService`, the sign-in component, and the route guard so the task changes the real auth seam instead of inventing a parallel path.
2. Implement a runtime-safe configuration approach for Supabase URL/key inputs that keeps checked-in defaults nonfunctional, reads real values from non-committed environment/build inputs, and leaves anonymous `/dashboard` protection unchanged when config is missing.
3. Improve auth readiness/error reporting so the sign-in path and tests can surface whether Supabase is unconfigured, client creation failed, or credentials were rejected, without leaking secrets in logs or UI.
4. Add or update focused automated coverage for the auth seam as needed so placeholder mode still redirects anonymous dashboard requests and configured mode exposes deterministic success/error states for later browser proof.
5. Document any required local env variable names or run-script expectations in code-adjacent comments or package scripts only; do not write secrets into tracked files.

## Must-Haves

- [ ] Real Supabase reviewer credentials can be supplied outside source control and used by the existing `/auth/sign-in` path in this worktree.
- [ ] Placeholder mode remains safe by default: no reviewer session is created, and anonymous `/dashboard` access still redirects to `/auth/sign-in`.
- [ ] Sign-in failures become explicit and test-visible, with no secret values echoed in UI, logs, or committed docs.

## Verification

- `cd front-end && pnpm run build`
- Run the focused auth/guard proof added or updated by this task to show anonymous `/dashboard` redirect still works and the sign-in path now exposes deterministic configured-vs-unconfigured behavior.

## Observability Impact

- Signals added/changed: reviewer auth readiness state, explicit sign-in error/success messaging, and any auth diagnostic state exposed through existing component/service seams.
- How a future agent inspects this: `/auth/sign-in` UI state, test output for the auth/guard seam, and the existing `/dashboard` redirect behavior in the browser.
- Failure state exposed: missing-config vs invalid-auth vs successful-session outcomes become distinguishable without inspecting raw secrets.

## Inputs

- `front-end/src/environments/environment.ts` — current placeholder Supabase config that blocks real auth.
- `front-end/src/app/core/services/supabase.service.ts` — current client creation gate keyed off `YOUR-*` placeholders.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — canonical sign-in/session seam that currently throws when Supabase is unavailable.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts` — existing reviewer sign-in flow that should remain the real UI path.
- `front-end/src/app/core/guards/auth.guard.ts` — anonymous dashboard boundary that must remain intact.
- S06 research summary — start with env/auth readiness first; use secure env collection if credentials are missing and never commit secrets.

## Expected Output

- `front-end/src/environments/environment.ts` and related auth files — updated to support non-committed runtime reviewer auth configuration and explicit diagnostics.
- Any focused auth/guard spec or package script touched by the task — proving safe placeholder behavior plus deterministic auth readiness handling.