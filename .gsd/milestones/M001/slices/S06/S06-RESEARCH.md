# S06: Authenticated reviewer proof hardening — Research

**Date:** 2026-03-17

## Summary

S06 is a targeted integration + environment-hardening slice centered on the gap left explicit by S03 and S05: the shipped reviewer workflow already exists and the anonymous auth boundary already works, but live proof still relies on a browser-only continuation because `front-end/src/environments/environment.ts` contains placeholder Supabase values and `SupabaseService` therefore never creates a client. The slice should target the real reviewer sign-in path, not new dashboard product work.

The key owned requirement is the still-open part of authenticated reviewer proof around **R006** and the roadmap’s S06 promise: prove a real authenticated reviewer session can reach `/dashboard`, open the existing reviewer queue/detail routes, change moderation status, and approve publication without the demo shim. S06 likely also strengthens the credibility of already-validated moderation/publication behavior in **R007** by proving those actions under a real auth session instead of a forced local continuation.

## Recommendation

Treat S06 as an auth-proof slice with three seams: **(1) environment/auth readiness**, **(2) mechanical reviewer-route proof under a real session**, and **(3) live browser evidence replacing the shim**. Build/prove them in that order.

Do **not** redesign auth. Reuse the existing Supabase-backed path already embodied in `AuthService`, `privateGuard`, the `/auth/sign-in` page, and the `/dashboard` route tree. The primary code risk is not product logic; it is proving the real session boundary cleanly and removing the known reviewer routed-spec fragility so a named verifier command can go green. Because `SupabaseService` disables itself whenever env values start with `YOUR-`, S06 must either provision real env values for local runtime or add a narrow, testable configuration seam that lets tests/browser runtime exercise the real auth path without weakening the production boundary.

## Implementation Landscape

### Key Files

- `front-end/src/environments/environment.ts` — Current blocker. Still contains `YOUR-URL` / `YOUR-KEY`, so `SupabaseService` returns `null` and real sign-in cannot work.
- `front-end/src/app/core/services/supabase.service.ts` — Auth client creation gate. `hasConfiguredCredentials()` is the hard switch between real Supabase auth and demo-only null client behavior.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — Canonical reviewer auth seam. `signIn()`, `session()`, `signOut()`, and OAuth all go through here; `requireClient()` currently throws when Supabase is unavailable.
- `front-end/src/app/core/guards/auth.guard.ts` — Real restricted-route enforcement. `privateGuard` redirects anonymous users to `/auth/sign-in`; `publicGuard` bounces signed-in users away from auth screens.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts` — Existing sign-in action. On success it navigates to `/dashboard`; this is the UI seam S06 should prove live.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html` — Reviewer login form surface. Still generic/English template copy, but functionally this is the route users hit after `/dashboard` redirect.
- `front-end/src/app/app.routes.ts` — Route boundary map: `/auth` guarded by `publicGuard`, `/dashboard` by `privateGuard`, `/intake` and `/actores` remain public.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — Restricted reviewer route tree: queue at `/dashboard` and detail at `/dashboard/cases/:caseToken`.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — Reviewer queue loader. Calls `ReviewerModerationService.loadQueue()` on page load; visible queue/status breakdown is the first post-login proof target.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — Reviewer case workflow. Owns `moderationForm`, `publicationForm`, `saveModeration()`, and `savePublicationSummary()`; this is the real post-auth action seam.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — Stable DOM hooks for verification: `data-testid="case-detail-status"`, `case-detail-feedback`, `case-detail-observability`, `save-moderation-button`, `save-publication-button`.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — Canonical moderation/publication persistence seam. Must remain the authority for status updates and publication-candidate writes after real login.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — Existing routed reviewer proof and current automated blocker. The final test still assumes `RouterTestingHarness.navigateByUrl()` returns a child component with `moderationForm`/`publicationForm`; real run still fails at line 348 with `Cannot read properties of undefined (reading 'patchValue')`.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — Best working pattern to borrow. It already avoided the flaky child-component cast by asserting routed DOM and driving reviewer state through the injected service when needed.
- `front-end/package.json` — Current named command surface. `test:reviewer-moderation` is the obvious S06 release gate once the routed reviewer suite is repaired or replaced.

### Build Order

1. **Prove/authenticate the environment seam first** — confirm how S06 will obtain a real Supabase session in the milestone worktree. Without this, browser proof cannot replace the shim and the slice stalls on placeholders. The planner should treat env readiness as the first unblocker.
2. **Repair the routed reviewer proof** — fix `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` so `cd front-end && pnpm run test:reviewer-moderation` can become a trustworthy gate. The known failure is mechanical, not product-level.
3. **Add or tighten an auth-aware automated proof** — once a real session seam exists, prove `/dashboard` admits an authenticated reviewer, renders the queue, opens `/dashboard/cases/:caseToken`, and preserves the existing moderation/publication flow through `ReviewerModerationService`.
4. **Run live browser verification with a real reviewer login** — replace the S05 browser-only continuation. Required path: anonymous `/dashboard` redirect still holds, sign in through `/auth/sign-in`, land on `/dashboard`, review a submitted report, set status, save publication summary, and confirm the resulting public candidate remains bounded.
5. **Close out metadata** — S06 summary/assessment should explicitly retire the “browser-only continuation” caveat from S03/S05 evidence while preserving the public-read boundary from S04/S05.

### Verification Approach

- Automated reviewer command: `cd front-end && pnpm run test:reviewer-moderation`
  - Today this runs and fails only in `reviewer-workflow.spec.ts:348`; service tests already pass.
- Existing assembled-flow guardrail to keep intact: `cd front-end && pnpm run test:end-to-end-publication-proof`
- Existing production integrity check: `cd front-end && pnpm run build`
- Live browser proof on local dev server:
  - Start app in worktree.
  - Verify anonymous `/dashboard` still redirects to `/auth/sign-in`.
  - Perform real sign-in through `/auth/sign-in` using configured Supabase reviewer credentials.
  - Assert `/dashboard` queue renders and `/dashboard/cases/:caseToken` loads existing confidential sections plus moderation/publication actions.
  - Use explicit browser assertions on visible status changes, success feedback, and absence of public-boundary leakage.
  - Re-check `/actores` / `/actores/:slug` after publication candidate save.

## Constraints

- `front-end/src/environments/environment.ts` currently uses placeholder Supabase credentials, and `front-end/src/app/core/services/supabase.service.ts` intentionally refuses to create a client in that state.
- The auth boundary is already correct and should not be weakened: `privateGuard` must continue redirecting anonymous `/dashboard` requests to `/auth/sign-in`.
- S04/S05 public-read architecture remains non-negotiable: public surfaces must continue reading only `justice-ledger.publication-candidates` / `publication_candidates`, not raw intake or confidential companion data.
- Per project knowledge, use `cd front-end && pnpm run <script>` from the worktree root for verification commands; avoid `pnpm --dir ... -- --watch=false` patterns.

## Common Pitfalls

- **Trying to “prove auth” without real credentials** — this just recreates the S05 shim situation. S06 must start by resolving the placeholder-env blocker or it cannot credibly close the slice.
- **Repeating the broken `navigateByUrl()` child-component cast** — `reviewer-workflow.spec.ts` currently fails because the routed return value does not safely expose `moderationForm`. Use the S05 pattern instead: routed DOM assertions plus direct access to the injected canonical service or a safe concrete component handle.
- **Over-scoping into new dashboard features** — the reviewer workflow already exists. S06 is proof hardening, not a fresh moderation implementation slice.
- **Breaking the anonymous boundary while adding auth proof** — `/intake` and `/actores` must remain public siblings; only `/dashboard` stays protected.

## Open Risks

- Real Supabase reviewer credentials may not yet exist locally; if so, S06 may need secure env collection and/or documented seed/setup steps before code-level proof can proceed.
- If the real auth session depends on remote Supabase state (reviewer user provisioning, redirect URLs, RLS), the slice may uncover operational setup work outside the Angular codebase.
- The sign-in UI is still generic template copy; if S06 requires reviewer-facing clarity, small copy adjustments may emerge, but they are secondary to the proof goal.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Angular | `analogjs/angular-skills@angular-routing` | none found locally; promising external skill |
| Angular | `analogjs/angular-skills@angular-forms` | none found locally; promising external skill |
| Supabase | `supabase/agent-skills@supabase-postgres-best-practices` | none found locally; promising external skill |
| Debugging/spec repair | `debug-like-expert` | available |
