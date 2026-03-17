---
id: T04
parent: S01
milestone: M001
provides:
  - Durable slice-level automated and runtime proof for the anonymous/public intake boundary, Spanish-first success UX, and private token issuance.
key_files:
  - front-end/src/app/intake/intake-flow.spec.ts
  - front-end/package.json
  - .gsd/milestones/M001/slices/S01/S01-PLAN.md
  - .gsd/STATE.md
key_decisions:
  - Use a dedicated Angular router integration spec plus a named `test:intake-flow` package script as the canonical rerunnable S01 proof target instead of relying on ad hoc `ng test` filters.
  - Verify restricted-route protection against the real auth guard by asserting the anonymous redirect to `/auth/sign-in` in both automated and browser-driven checks.
patterns_established:
  - For standalone Angular slices, prefer `RouterTestingHarness` for proof that must exercise lazy routes, route guards, and route-mounted UI together.
  - Preserve browser-visible token rendering and the `IntakeService.telemetry` success/error states as downstream observability hooks when later slices extend anonymous intake.
observability_surfaces:
  - `pnpm --dir front-end test:intake-flow`
  - `pnpm --dir front-end build`
  - `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200`
  - Browser-visible `.token-card strong` value after submission (`JL-04IY-J071-G028-7S1M` during this run)
  - `IntakeService.telemetry` success/error/tokenIssued signal surfaced by the intake page
  - Anonymous redirect target `/auth/sign-in` on restricted dashboard navigation
duration: 51m
verification_result: passed
completed_at: 2026-03-17T12:50:00-04:00
blocker_discovered: false
---

# T04: Add slice-level proof and handoff diagnostics for the restored anonymous intake flow

**Added a dedicated `intake-flow` proof target, passed the focused/build checks, and captured live browser evidence for anonymous submission, token display, and restricted-route auth enforcement.**

## What Happened

I added `front-end/src/app/intake/intake-flow.spec.ts` as the durable slice proof for S01. The spec uses Angular's `RouterTestingHarness` so it exercises the real standalone router configuration, lazy-loaded intake/auth routes, and the auth guard behavior instead of only unit-testing isolated helpers.

The spec proves two things that later slices must preserve:

1. An anonymous visitor can navigate to `/intake`, see the Spanish-first anonymous intake copy, submit the structured form payload, and reach the success state with a visible private token.
2. An anonymous visitor cannot enter `/dashboard`; the existing guard redirects them to `/auth/sign-in`.

I also added a named rerunnable command in `front-end/package.json`:

- `pnpm --dir front-end test:intake-flow`

That script is now the slice-native proof target for fresh environments.

For runtime proof, I started the real Angular dev server and drove the browser through the public intake flow. The submission succeeded in local demo mode and rendered a visible token in the success card. During this run, the browser showed token `JL-04IY-J071-G028-7S1M`. I then navigated to `/dashboard` in the same anonymous session and confirmed redirect to `/auth/sign-in`.

## Verification

Passed checks:

- `pnpm --dir front-end test:intake-flow`
  - Result: passed (`2 SUCCESS`)
  - Coverage proved:
    - anonymous `/intake` access
    - structured submission contract sent to `IntakeService.submitReport`
    - Spanish-first success copy
    - visible token rendering
    - redirect from `/dashboard` to `/auth/sign-in` for anonymous users

- `pnpm --dir front-end build`
  - Result: passed
  - Notes: existing bundle/style budget warnings remain, but the production build completed successfully.

- Runtime/browser verification against `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200`
  - Public access verified at `http://127.0.0.1:4200/intake`
  - Anonymous intake form submitted successfully with structured Spanish-first fields
  - Success state displayed:
    - `Reporte recibido`
    - `Guarda tu token privado en un lugar seguro.`
    - `Token privado`
    - rendered token value `JL-04IY-J071-G028-7S1M`
  - Restricted-route guard verified:
    - anonymous navigation to `/dashboard` redirected to `/auth/sign-in`
    - sign-in page content rendered after redirect

## Diagnostics

Canonical rerun commands for downstream executors:

- Focused slice proof:
  - `pnpm --dir front-end test:intake-flow`
- Production sanity check:
  - `pnpm --dir front-end build`
- Live runtime verification:
  - `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200`
  - Then verify in the browser:
    - `/intake` loads without login
    - submit the structured form
    - success state shows `.token-card strong`
    - `/dashboard` redirects to `/auth/sign-in`

Important inspection surfaces future slices should preserve:

- `front-end/src/app/intake/intake-flow.spec.ts`
  - durable route + guard + success-state slice proof
- `front-end/src/app/intake/data-access/intake.service.ts`
  - `telemetry()` remains the agent-usable signal for `phase`, `validationErrors`, `tokenIssued`, and user-facing messages
- `front-end/src/app/intake/features/intake-page/intake-page.component.html`
  - success-state token card and Spanish-first handoff copy are the browser-visible proof surfaces
- Restricted-route seam:
  - `front-end/src/app/core/guards/auth.guard.ts`
  - anonymous users must continue to land on `/auth/sign-in`

Failure surfaces to watch when extending into evidence handling/moderation:

- `/intake` stops being publicly reachable
- success panel no longer renders a token visibly
- `submitReport()` returns success without `caseToken`
- future UI changes remove or bypass `telemetry().phase/message/tokenIssued`
- restricted routes stop redirecting anonymous users to `/auth/sign-in`
- local demo fallback stops persisting when Supabase credentials are placeholders

Observed runtime note:

- The dev server produced two early Vite `net::ERR_ABORTED` requests for cached chunk URLs during browser startup, but the page stabilized, the form submitted successfully, and there were no console errors after load. This looks transient rather than slice-breaking.

## Deviations

- The slice plan suggested `pnpm --dir front-end test -- --runInBand intake-flow` or equivalent. The repository is Angular/Karma-based, so I recorded and shipped the project-native equivalent as `pnpm --dir front-end test:intake-flow`.

## Known Issues

- `pnpm --dir front-end build` still reports pre-existing Angular budget warnings for the initial bundle and `intake-page.component.css`, but the build passes and T04 did not change those budgets.

## Files Created/Modified

- `front-end/src/app/intake/intake-flow.spec.ts` — added the dedicated S01 router/integration proof for anonymous access, success-state token rendering, and restricted-route redirect behavior.
- `front-end/package.json` — added the named `test:intake-flow` command so later slices can rerun the proof directly.
- `.gsd/milestones/M001/slices/S01/S01-PLAN.md` — marked T04 complete.
- `.gsd/STATE.md` — advanced milestone state after finishing slice task execution.
