# S06: Authenticated reviewer proof hardening

**Goal:** Replace the placeholder-credential reviewer proof gap with a real authenticated reviewer path that can sign in through `/auth/sign-in`, reach the guarded `/dashboard` workflow, and complete moderation/publication actions with durable automated and live verification.
**Demo:** In the live app, an anonymous visitor is still redirected away from `/dashboard`, a real reviewer signs in with configured Supabase credentials, lands on the reviewer queue, opens a case detail route, changes status, saves a bounded publication summary, and the public actor surface still shows only approved bounded data.

## Must-Haves

- Real reviewer authentication is runtime-configurable in the milestone worktree without weakening the anonymous/public boundary or hardcoding secrets into source control.
- The routed reviewer proof is repaired so the named reviewer verification command goes green instead of failing on the fragile `navigateByUrl()` component assumption.
- Slice verification includes both automated proof and live browser proof for anonymous redirect, real reviewer sign-in, guarded dashboard access, moderation/publication actions, and preserved public redaction boundaries.

## Proof Level

- This slice proves: integration
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `cd front-end && pnpm run test:reviewer-moderation`
- `cd front-end && pnpm run test:end-to-end-publication-proof`
- `cd front-end && pnpm run build`
- Focused auth diagnostic proof shows inspectable failure-state output for reviewer sign-in (at minimum: unconfigured Supabase vs invalid credentials) without exposing secret values.
- Live browser proof on the local dev server using configured reviewer credentials: anonymous `/dashboard` redirects to `/auth/sign-in`, reviewer sign-in succeeds, `/dashboard` queue renders, `/dashboard/cases/:caseToken` saves moderation and publication changes, and `/actores` / `/actores/:slug` continue to exclude confidential strings.

## Observability / Diagnostics

- Runtime signals: `/dashboard` guard redirect behavior, reviewer queue/detail UI state, `ReviewerModerationService.telemetry`, auth sign-in success/error messages, and publication feedback banners.
- Inspection surfaces: `/auth/sign-in`, `/dashboard`, `/dashboard/cases/:caseToken`, `/actores`, browser assertions/logs, and the demo/publication storage seam used by the existing end-to-end proof.
- Failure visibility: visible auth failure state on the sign-in page, failed reviewer test output, case-detail feedback/observability test ids, and browser console/network capture during the live proof.
- Redaction constraints: reviewer credentials must be collected via secure env handling only; no secret values or confidential reporter details may be written into tracked docs or public proof artifacts.

## Integration Closure

- Upstream surfaces consumed: `front-end/src/environments/environment.ts`, `front-end/src/app/core/services/supabase.service.ts`, `front-end/src/app/core/auth/data-access/auth.service.ts`, `front-end/src/app/core/guards/auth.guard.ts`, reviewer dashboard routes/components, and the existing end-to-end/public actor proof seams from S03 and S05.
- New wiring introduced in this slice: runtime env/auth configuration for real reviewer login, repaired routed reviewer proof, and live verification that composes the real sign-in route with the shipped moderation/publication workflow.
- What remains before the milestone is truly usable end-to-end: S07 regression repair/closeout reconciliation after the real authenticated reviewer proof is in place.

## Tasks

- [x] **T01: Add runtime-configurable reviewer auth readiness and sign-in diagnostics** `est:1.5h`
  - Why: S06 cannot credibly retire the browser-only continuation until the worktree can obtain real Supabase credentials safely and the auth path exposes a clear success/failure seam for local verification.
  - Files: `front-end/src/environments/environment.ts`, `front-end/src/app/core/services/supabase.service.ts`, `front-end/src/app/core/auth/data-access/auth.service.ts`, `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts`, `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html`, `front-end/src/app/core/guards/auth.guard.ts`, `front-end/package.json`
  - Do: Add a narrow runtime configuration seam that reads reviewer Supabase settings from environment/build-time inputs instead of checked-in `YOUR-*` placeholders, keep placeholder mode non-authenticated by default, and preserve the existing anonymous redirect guard. Tighten auth-path diagnostics so missing or invalid config produces explicit reviewer-facing and test-visible failure signals instead of a generic null-client dead end. Note in the task plan that executors should use secure env collection for any required local keys and must not commit secrets.
  - Verify: `cd front-end && pnpm run build`, plus a focused auth-path check proving placeholder mode still redirects anonymous `/dashboard` to `/auth/sign-in` and configured mode can attempt real sign-in with visible error/success handling.
  - Done when: the app can be run in the worktree with real reviewer credentials supplied outside source control, placeholder mode remains safe by default, and the sign-in route exposes explicit state useful for both browser proof and debugging.
- [x] **T02: Repair the routed reviewer moderation proof around the real case-detail surface** `est:1h`
  - Why: the named reviewer verification command is the current automated blocker, and S06 needs a trustworthy regression gate before relying on live auth proof.
  - Files: `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, `front-end/package.json`
  - Do: Rewrite the fragile routed detail test to use the shipped routed DOM and/or a safe concrete component handle instead of assuming `RouterTestingHarness.navigateByUrl()` returns a component with `moderationForm`. Reuse the S05 proof pattern where appropriate so the spec verifies status changes, publication-summary saves, and observability hooks through the canonical reviewer service without depending on an invalid cast.
  - Verify: `cd front-end && pnpm run test:reviewer-moderation`
  - Done when: the reviewer moderation script passes green in the milestone worktree and specifically proves routed queue/detail behavior, moderation updates, publication-summary saves, and visible observability feedback.
- [x] **T03: Capture real authenticated reviewer proof and bounded public follow-through** `est:1.5h`
  - Why: S06 closes only when the live app demonstrates the real reviewer session path end-to-end and replaces the documented browser-only continuation caveat from S03/S05.
  - Files: `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md`, `.gsd/milestones/M001/slices/S06/S06-ASSESSMENT.md`, `.gsd/REQUIREMENTS.md`, `.gsd/STATE.md`, `front-end/src/app/end-to-end-publication-proof.spec.ts` (if a small auth-aware proof adjustment is needed), `front-end/package.json`
  - Do: Run the repaired automated gates, start the local app, collect reviewer credentials securely if needed, and perform explicit browser verification of anonymous dashboard redirect, real sign-in through `/auth/sign-in`, reviewer queue/detail actions, success feedback, and bounded `/actores` surfaces with confidential strings absent. Update slice closeout artifacts and requirement metadata so R006 no longer depends on the browser-only shim caveat and the slice records the real auth proof path plus any remaining operational prerequisites.
  - Verify: `cd front-end && pnpm run test:end-to-end-publication-proof`, `cd front-end && pnpm run build`, and the live browser assertion set recorded in S06 closeout artifacts.
  - Done when: S06 evidence shows a real authenticated reviewer session completed the shipped moderation workflow in the live app, public surfaces remained bounded, and milestone metadata reflects the replacement of the demo shim with real auth proof.

## Files Likely Touched

- `front-end/src/environments/environment.ts`
- `front-end/src/app/core/services/supabase.service.ts`
- `front-end/src/app/core/auth/data-access/auth.service.ts`
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts`
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md`
- `.gsd/milestones/M001/slices/S06/S06-ASSESSMENT.md`
- `.gsd/REQUIREMENTS.md`
- `.gsd/STATE.md`
