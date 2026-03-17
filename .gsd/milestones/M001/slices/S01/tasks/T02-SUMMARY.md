---
id: T02
parent: S01
milestone: M001
provides:
  - Restored the real Angular application source into the M001 worktree and mapped the concrete routing, auth, and Supabase persistence seams that later S01 tasks must extend.
key_files:
  - front-end/package.json
  - front-end/angular.json
  - front-end/src/main.ts
  - front-end/src/app/app.routes.ts
  - front-end/src/app/core/guards/auth.guard.ts
  - front-end/src/app/core/auth/data-access/auth.service.ts
  - front-end/src/app/core/services/supabase.service.ts
  - front-end/src/environments/environment.development.ts
  - .gsd/milestones/M001/slices/S01/tasks/T02-SUMMARY.md
key_decisions:
  - Treat ../../../front-end as the project-provided source-of-truth for this task and restore it directly into ./front-end without fabricating any replacement scaffold.
  - Use the discovered Angular/Supabase files as the canonical S01 seams, with Supabase client configuration under front-end/src/app/core/services and environment files standing in for the originally assumed supabase/ directory.
patterns_established:
  - When a milestone worktree is metadata-only but a sibling project tree contains the real app, restore that tree into the worktree first and then map planned paths to discovered equivalents before continuing feature work.
observability_surfaces:
  - Repository inventory under front-end/, targeted seam inspection in app.routes/auth.guard/auth.service/supabase.service, and environment entry files that expose the current Supabase runtime wiring
duration: 27m
verification_result: passed
completed_at: 2026-03-17T12:21:16-04:00
blocker_discovered: false
---

# T02: Restore the real application source into this worktree and re-establish concrete S01 seams

**Restored the real Angular app into `front-end/` and identified the concrete routing, auth, and Supabase seam files S01 must modify next.**

## What Happened

I followed the task contract by restoring the actual application source from the project-adjacent source-of-truth at `../../../front-end` into this worktree as `./front-end`. I explicitly avoided inventing a replacement scaffold.

Key findings after restoration:
- The executable app entry points now exist in this worktree at `front-end/package.json`, `front-end/angular.json`, `front-end/src/main.ts`, `front-end/src/app/app.config.ts`, and `front-end/src/app/app.component.ts`.
- The canonical route seam for S01 is `front-end/src/app/app.routes.ts`.
- The canonical auth seams are `front-end/src/app/core/guards/auth.guard.ts`, `front-end/src/app/core/auth/data-access/auth.service.ts`, and `front-end/src/app/core/auth/features/auth-shell/auth-routing.ts`.
- The canonical persistence/runtime seam is not a separate `supabase/` folder in this app. Instead, Supabase is currently wired through `front-end/src/app/core/services/supabase.service.ts` with credentials sourced from `front-end/src/environments/environment.development.ts` and `front-end/src/environments/environment.ts`.
- Restricted operator routes currently live under `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts`, while the public landing route lives under `front-end/src/app/features/landing/features/landing-page/landing-page.component.ts`.

Path-equivalent mapping for downstream S01 work:
- Planned `front-end/package.json` → exact match: `front-end/package.json`
- Planned `front-end/src/app/app.routes.ts` → exact match: `front-end/src/app/app.routes.ts`
- Planned `front-end/src/app/core/auth/*` → discovered concrete files under `front-end/src/app/core/auth/data-access/*`, `front-end/src/app/core/auth/features/auth-shell/*`, and related auth feature components
- Planned `supabase/*` → discovered equivalent seams: `front-end/src/app/core/services/supabase.service.ts` plus `front-end/src/environments/environment*.ts`

This re-establishes a concrete base for T03/T04 without introducing any parallel structure.

## Verification

Executed and confirmed:
- `find ../../.. -maxdepth 4 \( -type d -name 'front-end' -o -type d -name 'supabase' -o -type f -name 'angular.json' -o -type f -name 'package.json' \) | sort` → identified `../../../front-end` as the available project source-of-truth.
- `cp -R ../../../front-end/. ./front-end/ && rm -rf ./front-end/.git` → restored the app into the current worktree without nesting a separate git repo.
- `find ./front-end -maxdepth 3 -type f | sort` → showed package/runtime files now present in this worktree.
- `find front-end/src/app -maxdepth 8 -type f | sort` → showed the restored Angular feature/auth/dashboard file tree.
- Targeted file inspection confirmed the seams future S01 tasks must extend:
  - `front-end/src/app/app.routes.ts`
  - `front-end/src/app/core/guards/auth.guard.ts`
  - `front-end/src/app/core/auth/data-access/auth.service.ts`
  - `front-end/src/app/core/auth/features/auth-shell/auth-routing.ts`
  - `front-end/src/app/core/services/supabase.service.ts`
  - `front-end/src/environments/environment.development.ts`
  - `front-end/src/environments/environment.ts`

Slice-level verification status for this intermediate task:
- Repository restoration verification: passed.
- Route/auth/persistence seam identification: passed.
- `front-end/src/app/intake/intake-flow.spec.ts` existence: not yet applicable in T02.
- `pnpm --dir front-end test -- --runInBand intake-flow`: not yet applicable in T02.
- Browser-driven public intake flow and restricted-route proof: not yet applicable in T02 because the intake feature is not implemented yet.

## Diagnostics

Future agents can inspect the restored baseline with:
- `find front-end/src/app -maxdepth 8 -type f | sort`
- `read front-end/src/app/app.routes.ts`
- `read front-end/src/app/core/guards/auth.guard.ts`
- `read front-end/src/app/core/auth/data-access/auth.service.ts`
- `read front-end/src/app/core/services/supabase.service.ts`
- `read front-end/src/environments/environment.development.ts`

Failure states this task now exposes clearly:
- Missing restored tree under `front-end/`
- Wrong source copied into the worktree
- Missing auth guard/auth shell/dashboard routing files
- Missing Supabase service or environment wiring, which would invalidate the remaining S01 plan assumptions

## Deviations

The original plan expected a possible `supabase/` directory, but the restored real app uses a client-side Supabase integration instead. I treated `front-end/src/app/core/services/supabase.service.ts` plus `front-end/src/environments/environment*.ts` as the canonical persistence/runtime equivalents and recorded that mapping here for downstream tasks.

## Known Issues

- No standalone `supabase/` directory exists in the restored source.
- The restored app is an Angular/Supabase template with landing, auth, and dashboard flows, but it does not yet contain any intake-specific feature files, tests, or token issuance path.
- Environment files still contain placeholder Supabase credentials, so any later runtime verification that depends on a real backend will need valid project configuration.

## Files Created/Modified

- `front-end/package.json` — restored the real application package manifest and scripts into the worktree.
- `front-end/angular.json` — restored the Angular workspace/build configuration.
- `front-end/src/main.ts` — restored the Angular bootstrap entry point.
- `front-end/src/app/app.routes.ts` — confirmed the canonical routing seam S01 will extend.
- `front-end/src/app/core/guards/auth.guard.ts` — confirmed the current public/private auth boundary implementation.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — confirmed the existing Supabase-backed auth service seam.
- `front-end/src/app/core/services/supabase.service.ts` — confirmed the discovered persistence/runtime seam replacing the originally assumed `supabase/` path.
- `front-end/src/environments/environment.development.ts` — confirmed development Supabase configuration seam.
- `front-end/src/environments/environment.ts` — confirmed production Supabase configuration seam.
- `.gsd/milestones/M001/slices/S01/tasks/T02-SUMMARY.md` — recorded the restoration source, discovered path mappings, and verification evidence.
