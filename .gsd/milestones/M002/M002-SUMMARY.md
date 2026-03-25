---
summary: Post-M002 product and UX pass after milestone closeout
verification_result: partial
verification:
  - `pnpm --dir front-end run build`
notes:
  - Canonical live Supabase end-to-end proof remains blocked at reviewer sign-in; this pass did not clear R038.
  - Summary captures UI, IA, schema-contract, and auth-session changes made after the M002 closeout artifacts.
---

# Post-M002 Product/UI Summary

## What changed

After M002 closeout was recorded truthfully as blocked, the product received a substantial UX and IA pass without changing the underlying milestone verdict.

### Landing / public IA
- `/` no longer redirects to intake; it is a real landing page.
- The landing page then evolved from a route hub into an editorial public front page.
- Reviewer/admin entry is no longer promoted from the landing page.
- Public route was renamed from `/actores` to `/eventos` in user-facing navigation and routing.
- The landing page now emphasizes recent public events with a newspaper/editorial feel.
- The current landing design includes two tabs:
  - corroborated / published
  - not yet proven

### Theme / UX direction
- App was normalized toward a single dark visual system across landing, auth, intake, dashboard, and public routes.
- Google auth buttons were removed from sign-in and sign-up flows.
- Intake optional sections were made collapsible to reduce noise.
- Intake `urgencyLevel` was removed from the active app contract and a forward migration was added to drop `urgency_level` from `public.intake_reports`.

### Dashboard / public surface cleanup
- Large observability panels were removed from:
  - main reviewer dashboard screens
  - public `/eventos` list/detail pages
- The dedicated `/dashboard/diagnostics` page was added temporarily, then removed entirely per user preference.
- Current direction is to keep truthful live-path state in services/failure handling without surfacing dedicated diagnostics UI in the main product.

### Auth refresh bug
- Reviewer refresh persistence regression was traced to Supabase client config disabling session persistence and token refresh.
- Restored browser auth persistence behavior so refresh can retain session state.

## Important implementation notes

### Public event terminology
- User-facing route/copy now says `/eventos` and treats the public surface as event-oriented.
- Internal code/data model still uses actor-centered identifiers such as `actorDisplayName` and `actorRole` in the publication/public-record layer.
- This was intentionally kept low-risk; terminology changed outwardly without a full internal refactor.

### Editorial tab behavior
- The landing page’s corroborated/not-yet-proven split currently relies on the existing public publication model.
- `published` is treated as corroborated.
- Other still-visible public records are treated as not-yet-proven.
- If stricter editorial meaning is needed later, the backend/public visibility model should be expanded explicitly instead of relying on this inference.

### Canonical blocker still stands
- M002 remains blocked.
- The authoritative live blocker is still the reviewer sign-in defect documented in:
  - `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-45-06-167Z/`
- Symptoms remain:
  - email input does not retain typed text
  - keystrokes spill into password field
  - no auth request is emitted
  - harness stays on `/auth/sign-in`

## Files/features most affected in this pass
- `front-end/src/app/app.routes.ts`
- `front-end/src/app/features/landing/features/landing-page/*`
- `front-end/src/app/core/auth/features/auth-sign-in/*`
- `front-end/src/app/core/auth/features/auth-sign-up/*`
- `front-end/src/app/core/services/supabase.service.ts`
- `front-end/src/app/core/auth/data-access/auth.service.ts`
- `front-end/src/app/intake/features/intake-page/*`
- `front-end/src/app/intake/data-access/intake.service.ts`
- `front-end/src/app/intake/models/intake-report.model.ts`
- `front-end/src/app/features/dashboard/pages/home/*`
- `front-end/src/app/features/dashboard/pages/case-detail/*`
- `front-end/src/app/features/dashboard/layout/*`
- `front-end/src/app/features/public-records/pages/*`
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`
- `supabase/migrations/20260318_002_drop_intake_urgency_level.sql`

## Verification run during this pass
- Repeated `pnpm --dir front-end run build` passes after major UI/IA changes.
- No new canonical live Supabase walkthrough success artifact was produced in this pass.

## Current product shape after this summary
- Public homepage: editorial event landing page
- Public archive/detail: `/eventos`
- Anonymous report entry: `/intake`
- Reviewer auth remains direct-only via `/auth/sign-in`
- Reviewer dashboard remains available under `/dashboard` after auth
- No dedicated diagnostics page or public observability panels remain in the main UX
