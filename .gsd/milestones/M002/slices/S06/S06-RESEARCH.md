# M002/S06 — Research

**Date:** 2026-03-18

## Summary

S06 owns the last unproven part of M002: turning the already-built canonical `verify:end-to-end-live-supabase` harness into a **successful live artifact run** in a fully prepared environment. The slice is not primarily about inventing new product behavior. It is about executing the existing harness against the real app + real Supabase + real reviewer auth path, then capturing the resulting success artifacts and linking that proof into milestone closeout. This directly targets **R038** and supports the remaining milestone closeout proof bar around **R027, R028, R033, R034, R035, R036, and R037** by replacing “blocked-but-truthful” evidence with one successful assembled walkthrough.

The codebase already contains the right implementation seam. `front-end/scripts/verify-end-to-end-live-supabase.mjs` owns preflight, optional dev-server startup, reviewer-session bootstrap, the `/intake` → `/dashboard` → `/dashboard/cases/:caseToken` → `/actores` → `/actores/:slug` walkthrough, and artifact emission. The main research finding is that S06 should stay focused on **environment preparation, harness execution, and proof capture**, not on broad code changes. If anything needs changing, it should be only small hardening around readiness assumptions or artifact/reporting gaps discovered while running the real harness.

## Recommendation

Use the existing S05 harness as the single authoritative path. Do **not** create a second walkthrough script, alternate verification command, or parallel status vocabulary. Prepare the environment so the current command can pass end-to-end, run `pnpm --dir front-end run verify:end-to-end-live-supabase`, inspect the generated success artifacts under `front-end/.artifacts/verify-end-to-end-live-supabase/`, and then update milestone records to point at that successful run.

Build/prove in this order:
1. Confirm harness prerequisites and accepted reviewer-session mechanisms.
2. Prepare secrets/runtime/session outside source control.
3. Execute the canonical command and inspect where it blocks, if anywhere.
4. Only if the real run exposes a harness defect, patch the smallest possible file(s) in the harness or auth/readiness seam.
5. Re-run until one full successful artifact set exists, then update roadmap/requirements/summary metadata.

The `agent-browser` skill is relevant conceptually because the slice is browser-driven, but the project already embedded the browser flow directly into the Node harness via Playwright. The `test` skill guidance also applies: match existing verification surfaces and avoid inventing a new test style. Here that means reusing the existing command, artifacts, and telemetry-bearing UI selectors instead of hand-rolling a separate proof flow.

## Implementation Landscape

### Key Files

- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — canonical S05/S06 harness. Owns env alias resolution, blocked-preflight reasons, optional local dev server startup, Playwright walkthrough, reviewer credential bootstrap/storage-state handling, route-by-route assertions, and artifact emission.
- `front-end/package.json` — exposes the canonical entrypoint `verify:end-to-end-live-supabase`; S06 should keep using this command rather than adding another one.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — assembled contract boundary for the success/blocked telemetry vocabulary. Useful as the authoritative automation contract if the live harness exposes ambiguity about expected states.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — defines the real intake labels/selectors the harness fills (`Fecha del incidente`, `Lugar o referencia`, `Tipo de incidente`, `Enviar reporte`, `.status-card.failure`, `.success-panel`, `.token-card`).
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html` — defines the real reviewer sign-in labels/selectors the harness uses for credential bootstrap (`Email address`, `Password`, `Sign In`, `[data-testid="reviewer-auth-diagnostics"]`, `[data-testid="reviewer-auth-error"]`).
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts` — sign-in behavior; redirects to `/dashboard` on success. If live auth bootstrap fails despite valid credentials, inspect here together with `AuthService`.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — reviewer auth readiness and sign-in implementation. Uses Supabase client readiness and sets reviewer auth diagnostics; likely the first code seam to inspect if the live run blocks at auth despite valid env.
- `front-end/src/app/core/guards/auth.guard.ts` — reviewer route gate. Anonymous users redirect to `/auth/sign-in`; the harness depends on a real session to pass this boundary.
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — reviewer queue observability card and queue list selectors used by the harness (`[data-testid="queue-observability-card"]`, `[data-testid="queue-list"]`).
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — reviewer detail/write selectors used by the harness (`[data-testid="case-detail-observability"]`, `[data-testid="case-detail-write-state"]`, `[data-testid="save-moderation-button"]`, `[data-testid="save-publication-button"]`, formcontrol selectors).
- `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` — public list selectors used by the harness (`[data-testid="public-actor-list-observability"]`, `[data-testid="public-actor-list-grid"]`, `[data-testid="public-actor-featured-card"]`).
- `front-end/src/app/features/public-records/pages/actor-record-detail/actor-record-detail.component.html` — public detail selectors used by the harness (`[data-testid="public-actor-detail-observability"]`, `[data-testid="public-actor-detail-name"]`, `[data-testid="public-actor-rollup-list"]`).
- `.gsd/milestones/M002/slices/S05/S05-UAT.md` — already documents the exact prerequisite shapes and the intended success-path UAT for the live command; use this as the operational checklist for S06.
- `front-end/.artifacts/verify-end-to-end-live-supabase/` — authoritative output location. S06 success should end with one timestamped directory containing at least `summary.json`, `timeline.log`, `trace.zip`, `public-list.png`, `public-detail.png`, and `final-page.png`.

### Build Order

1. **Prove readiness shape first.**
   - The harness accepts: `JL_SUPABASE_URL`/`SUPABASE_URL`, `JL_SUPABASE_ANON_KEY`/`SUPABASE_ANON_KEY`, `JL_APP_URL`/`APP_URL`/`E2E_BASE_URL`, plus reviewer readiness via `JL_REVIEWER_STATE`/`REVIEWER_SESSION_STATE`, saved `.gsd/browser-state/{reviewer|default}.json`, or `JL_REVIEWER_EMAIL` + `JL_REVIEWER_PASSWORD`.
   - This is the highest-risk dependency because S05 already proved the code path but also documented that the current environment lacked these prerequisites.

2. **Run the canonical harness unchanged before editing anything.**
   - If it still blocks at preflight, that is an environment task, not a code task.
   - If it reaches runtime but blocks in a specific stage, capture the artifact directory and use that stage as the minimal debugging target.

3. **If needed, harden only the live-proof seam.**
   - Expected likely adjustment zones: reviewer credential bootstrap in `verify-end-to-end-live-supabase.mjs`, auth readiness/redirect behavior in `AuthService` + sign-in component, or brittle copy/selector assumptions in the route templates.
   - Do not redesign telemetry or create a separate test harness.

4. **Once one success run exists, update milestone metadata and requirement validation.**
   - S06 is a proof-capture slice. The final work is likely documentation/traceability updates more than code changes.

### Verification Approach

Primary verification:
- `pnpm --dir front-end run verify:end-to-end-live-supabase`
  - Success criteria for S06: exits successfully, completes all six stages, and writes a success artifact directory under `front-end/.artifacts/verify-end-to-end-live-supabase/`.

Contract/regression verification if code changes are required:
- `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- `pnpm --dir front-end run build`

Observable success signals from the live run:
- Intake success panel shows a real `JL-CASE-...` token and does **not** show `.status-card.failure`.
- Reviewer queue page loads `[data-testid="queue-observability-card"]` and the queue content contains the issued case token.
- Reviewer case detail loads `[data-testid="case-detail-observability"]` and post-save `[data-testid="case-detail-write-state"]` contains `Escritura en vivo confirmada`.
- Public list loads `[data-testid="public-actor-list-observability"]` and the published actor name appears in list/featured/body text.
- Public detail loads `[data-testid="public-actor-detail-observability"]` and `[data-testid="public-actor-detail-name"]` contains the published actor name.
- Artifact directory contains `summary.json`, `timeline.log`, `trace.zip`, `public-list.png`, `public-detail.png`, and `final-page.png`.

## Constraints

- S06 should preserve **one canonical proof surface**: `pnpm --dir front-end run verify:end-to-end-live-supabase`. S05 explicitly established that no second ad hoc live-proof command should be created.
- The working environment must remain outside source control for secrets/session state. The harness already supports env vars and saved browser state; do not hardcode credentials or commit state files.
- The reviewer route is truly guarded by `AuthService.session()` + `privateGuard`; anonymous access will redirect to `/auth/sign-in`. Successful S06 proof therefore requires a real reviewer-authenticated session, not a local bypass.
- The walkthrough depends on the current Spanish UI labels and test IDs. Selector changes in templates can break the harness even if the product behavior is otherwise correct.
- The harness resolves Playwright via `createRequire(import.meta.url).resolve('playwright')` because this workspace layout does not rely on a frontend-local Playwright install. Preserve that portability if the script needs edits.

## Common Pitfalls

- **Treating a blocked run as a harness bug** — S05 intentionally made blocked preflight/runtime runs first-class proof. Only change code after confirming the prerequisites are actually present and the failure is no longer just environment readiness.
- **Creating a second walkthrough mechanism** — the roadmap and S05 forward intelligence both make this a mistake. Extend/fix `front-end/scripts/verify-end-to-end-live-supabase.mjs` instead.
- **Forgetting reviewer session prep** — missing reviewer state/credentials is its own explicit `reviewer-auth-session` blocker. This is the most likely reason the happy path will still fail after Supabase/runtime env vars are set.
- **Relying on brittle copy instead of the established selectors/telemetry cards** — the harness already uses data-testids and labels from the real route surfaces. Keep any fixes aligned to those existing seams.

## Open Risks

- The real Supabase project may still surface stage-specific live blockers (RLS, auth role, publication write/readback mismatch) that were not hit in mocked contract tests. If so, S06 may expose a genuine integration defect rather than a harness issue.
- Reviewer credential bootstrap may fail even with valid credentials if the live auth flow differs from the current `Email address` / `Password` / `Sign In` assumptions or if OAuth-only reviewer access is required in practice.
- The derived slug expectation in the harness (`slugify(...)` from actor display name + role + city) assumes the live public-record pipeline uses the same slug shape as the current route contract.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Browser-driven live walkthrough verification | `agent-browser` | available |
| Test/verification convention matching | `test` | available |

## Sources

- Existing success/blocked proof shape, prerequisites, and artifact contract come from the established S05 outputs and UAT for the same canonical harness (source: `.gsd/milestones/M002/slices/S05/S05-SUMMARY.md`, `.gsd/milestones/M002/slices/S05/S05-UAT.md`).
