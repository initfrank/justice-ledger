---
id: T03
parent: S01
milestone: M001
provides:
  - Spanish-first anonymous intake UI, structured report persistence, and private token issuance on the restored Angular app.
key_files:
  - front-end/src/app/app.routes.ts
  - front-end/src/app/app.config.ts
  - front-end/src/app/core/services/supabase.service.ts
  - front-end/src/app/core/auth/data-access/auth.service.ts
  - front-end/src/app/intake/data-access/intake.service.ts
  - front-end/src/app/intake/data-access/intake.service.spec.ts
  - front-end/src/app/intake/features/intake-page/intake-page.component.html
  - front-end/src/app/intake/models/intake-report.model.ts
key_decisions:
  - Use Supabase as the primary write path but fall back to local browser persistence when the checked-in demo environment still contains placeholder Supabase credentials.
  - Make Supabase and auth initialization runtime-safe under placeholder credentials so the public anonymous intake route still renders and restricted routes continue denying unauthenticated access.
patterns_established:
  - In restored template-based apps, harden external-client initialization first so public UX can degrade safely in unconfigured milestone worktrees instead of crashing at bootstrap.
observability_surfaces:
  - IntakeService telemetry signal (phase, validationErrors, tokenIssued, message), browser-visible validation/success states, localStorage key justice-ledger.intake-reports in demo mode, and the focused intake contract test.
duration: 4h22m
verification_result: passed
completed_at: 2026-03-17T16:43:28Z
blocker_discovered: false
---

# T03: Implement Spanish-first structured intake submission with token issuance on the restored app

**Added a Spanish-first anonymous intake flow that issues a private case token at submission time and verifies the public/restricted boundary in the restored Angular app.**

## What Happened

Extended the restored Angular/Supabase template into a real anonymous intake flow rooted at `/intake` and made it the default public entry route. Added typed intake models plus an `IntakeService` that builds the structured payload, generates a private `JL-...` case token during creation, and persists either through Supabase (`intake_reports`) or a local demo fallback when the checked-in environment still uses placeholder Supabase credentials.

Built a Spanish-first intake page with a serious, calm tone, structured incident fields, freeform narrative capture, validation feedback, submission telemetry, and a success state that displays the private token and instructs the reporter to save it securely. Also hardened `SupabaseService` and `AuthService` so placeholder credentials no longer crash the public app at bootstrap; unauthenticated access to `/dashboard` still redirects to `/auth/sign-in`.

Added focused automated coverage in `front-end/src/app/intake/data-access/intake.service.spec.ts` for payload shape, local demo persistence, and token issuance behavior. Cleaned stale root/auth/home spec/export mismatches encountered while getting the Angular test/build pipeline green in the restored worktree, and registered Angular `es` locale data so the success receipt date renders without runtime pipe errors.

## Verification

- Automated contract test passed from the worktree app root:
  - `pnpm test --watch=false --include src/app/intake/data-access/intake.service.spec.ts`
  - Result: `TOTAL: 2 SUCCESS`
- Production build passed:
  - `pnpm build`
  - Result: success with existing bundle-budget warnings only.
- Live app verification passed via browser against the local dev server:
  - Opened `http://127.0.0.1:4200/intake` without login.
  - Verified Spanish-first public intake UI rendered.
  - Submitted a structured report plus narrative.
  - Observed Spanish success state containing a private token, e.g. `JL-1XLJ-SMF1-TRW9-RI0W`.
  - Verified no new console errors after the successful submission path.
- Public/private boundary verification passed:
  - Navigated to `http://127.0.0.1:4200/dashboard` unauthenticated.
  - Observed redirect to `http://127.0.0.1:4200/auth/sign-in`.

## Diagnostics

- Inspect the intake UI at `front-end/src/app/intake/features/intake-page/*`.
- Inspect payload/token behavior at `front-end/src/app/intake/data-access/intake.service.ts`.
- Re-run the focused contract test with:
  - `pnpm test --watch=false --include src/app/intake/data-access/intake.service.spec.ts`
- Re-run the build with:
  - `pnpm build`
- In demo/local fallback mode, submitted records are stored in browser localStorage under:
  - `justice-ledger.intake-reports`
- Runtime submission state is exposed through the `IntakeService.telemetry` signal and surfaced in the form as validation, failure, or success states.

## Deviations

- The restored app did not include usable Supabase credentials or a provisioned anonymous write backend in this worktree. To preserve the task’s live-demo requirement without fabricating a backend, the submission path now prefers Supabase when configured and otherwise persists locally while still generating and returning the same token shape future slices can consume.
- While executing T03, stale restored tests and component export conventions blocked Angular test compilation. I aligned those imports/exports so the named intake contract test and application build could run in this worktree.

## Known Issues

- `pnpm build` reports pre-existing bundle-budget warnings for the restored template plus the new intake CSS exceeding the 4 kB component style budget by 36 bytes. These warnings do not block runtime behavior or the T03 verification proof.
- Auth screens remain English-first (`Welcome back`, etc.). T03 only changed the public/reporter-facing intake flow; broader localization remains for later work.

## Files Created/Modified

- `front-end/src/app/app.routes.ts` — redirected the root path to the public `/intake` route and kept dashboard auth-gated.
- `front-end/src/app/app.config.ts` — registered Spanish locale data and provided `LOCALE_ID`.
- `front-end/src/app/core/services/supabase.service.ts` — made Supabase client initialization safe when placeholder credentials are present.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — degraded auth safely when Supabase is unconfigured while preserving no-session behavior for guards.
- `front-end/src/app/intake/models/intake-report.model.ts` — added structured intake payload, result, and telemetry model types.
- `front-end/src/app/intake/data-access/intake.service.ts` — added payload shaping, token issuance, Supabase/local persistence, and telemetry.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — added focused automated contract coverage for structured payload handling and returned token issuance.
- `front-end/src/app/intake/features/intake-page/intake-page.component.ts` — added the standalone Spanish-first anonymous intake component logic.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — added structured intake form, validation surfaces, and token success state.
- `front-end/src/app/intake/features/intake-page/intake-page.component.css` — added the editorial, serious visual treatment for the public intake page.
- `front-end/src/app/app.component.spec.ts` — updated stale restored root-shell expectations.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts` — switched to named export for consistent routing/test compilation.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.spec.ts` — aligned import style with the component export.
- `front-end/src/app/core/auth/features/auth-sign-up/auth-sign-up.component.ts` — switched to named export for consistent routing/test compilation.
- `front-end/src/app/core/auth/features/auth-sign-up/auth-sign-up.component.spec.ts` — aligned import style with the component export.
- `front-end/src/app/core/auth/features/auth-shell/auth-routing.ts` — updated lazy imports to explicit named exports.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — switched to named export for consistent routing/test compilation.
- `front-end/src/app/features/dashboard/pages/home/home.component.spec.ts` — aligned import style with the component export.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — updated the home lazy import to explicit named export.
