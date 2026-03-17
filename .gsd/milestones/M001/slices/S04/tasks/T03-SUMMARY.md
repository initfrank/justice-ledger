---
id: T03
parent: S04
milestone: M001
provides:
  - Slice-level integration proof that the public actor service, anonymous routes, production build, and live browser flow compose cleanly.
key_files:
  - .gsd/milestones/M001/slices/S04/S04-SUMMARY.md
  - .gsd/milestones/M001/slices/S04/tasks/T03-SUMMARY.md
  - .gsd/milestones/M001/slices/S04/S04-PLAN.md
  - .gsd/STATE.md
  - .gsd/KNOWLEDGE.md
key_decisions:
  - Close S04 against the existing demo publication-candidate storage seam and document the working Windows-safe verification command used in this harness.
patterns_established:
  - Future public-record regressions should be checked first with the targeted public-record script, then the /actores observability panels, then browser console/network logs.
observability_surfaces:
  - Browser UI under /actores and /actores/:slug
  - data-testid="public-actor-list-observability"
  - data-testid="public-actor-detail-observability"
  - localStorage key justice-ledger.publication-candidates
  - public-record route and service specs
duration: 35m
verification_result: passed
completed_at: 2026-03-17T14:21:00-04:00
blocker_discovered: false
---

# T03: Close the slice with integrated build and live public-surface verification

**Verified the public actor slice end-to-end with passing targeted specs, a green production build, and a clean anonymous `/actores` browser walkthrough.**

## What Happened

I executed the slice closeout in the milestone worktree, starting with the required targeted service/route verification plus a production build. The task plan’s literal `pnpm --dir front-end test -- --watch=false ...` form failed in this Windows harness before reaching Angular, so I verified the same scope with the repo’s dedicated script and working shell form: `cd front-end && pnpm run test:public-actor-records && pnpm run build`.

That run passed all five targeted specs and produced a successful build. The build emitted existing budget warnings only; no S04-specific integration errors appeared, so no product code changes were required for this task.

For the live proof, I started the Angular dev server on `127.0.0.1:4200`, seeded `localStorage['justice-ledger.publication-candidates']` with three visible demo publication candidates and one withheld candidate, then walked the real public flow in the browser. The `/actores` list rendered Spanish-first copy, bounded actor summaries, visible public statuses, and demo-storage observability counts. Navigating to `/actores/agente-jose-nunez-policia-municipal-san-pedro` showed the bounded detail page with both accusation rollup entries and their public case tokens.

I also verified that reviewer-only or confidential content stayed absent from the public surface: no `Acceso revisor`, `Contacto seguro`, `No publicar`, `Evidencia y referencias`, withheld actor name, or seeded confidential phone value appeared in the DOM. Browser console logs were empty and browser network error logs were empty for the walkthrough.

I wrote the slice closeout summary with the automated/runtime proof, the demo-storage assumption, the Windows-safe verification command, and the main observability surfaces S05 should trust first.

## Verification

- Automated targeted verification passed:
  - `cd front-end && pnpm run test:public-actor-records`
  - Result: **5/5 SUCCESS**
- Production build passed:
  - `cd front-end && pnpm run build`
  - Result: **success** with existing bundle-budget warnings only
- Live browser verification passed at `http://127.0.0.1:4200/actores`
  - Confirmed anonymous access to `/actores`
  - Confirmed Spanish-first heading/status labels
  - Confirmed grouped rollup rendering on `/actores/agente-jose-nunez-policia-municipal-san-pedro`
  - Confirmed reviewer-only/confidential strings absent from the public DOM
  - Confirmed browser console logs were empty
  - Confirmed browser network error logs were empty

## Diagnostics

Inspect S04 later with:

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts`
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`
- Live UI at `/actores` and `/actores/:slug`
- `data-testid="public-actor-list-observability"`
- `data-testid="public-actor-detail-observability"`
- Demo storage key `justice-ledger.publication-candidates`
- Browser console/network logs during the public walkthrough

## Deviations

- The task plan’s literal `pnpm --dir front-end test -- --watch=false ...` verification command was not runnable in this Windows harness/repo combination due to argument parsing drift before Angular execution. I used the repo-equivalent working form `cd front-end && pnpm run test:public-actor-records && pnpm run build` to verify the same slice scope and documented that constraint in the slice summary and team knowledge.

## Known Issues

- `ng build` still emits pre-existing budget warnings unrelated to S04 (`initial` bundle budget and `intake-page.component.css` budget). They are not blocking this slice but remain visible for later cleanup.

## Files Created/Modified

- `.gsd/milestones/M001/slices/S04/S04-SUMMARY.md` — recorded slice closeout proof, demo-storage assumptions, diagnostics, and S05 handoff constraints.
- `.gsd/milestones/M001/slices/S04/tasks/T03-SUMMARY.md` — recorded task execution, verification evidence, deviations, and known issues.
- `.gsd/milestones/M001/slices/S04/S04-PLAN.md` — marked T03 complete.
- `.gsd/STATE.md` — advanced project state after finishing S04/T03.
- `.gsd/KNOWLEDGE.md` — captured the Windows-safe pnpm verification gotcha for future agents.
