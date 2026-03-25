# S07: Reviewer workflow regression repair and closeout reconciliation — Research

**Date:** 2026-03-17

## Summary

S07 is targeted closeout work, not new product exploration. In the current worktree, the shipped frontend is still largely the original Angular + Supabase template: `front-end/src/app/app.routes.ts`, `features/dashboard/*`, `auth-sign-in.component.*`, and `environment*.ts` do not match the richer S03–S06 artifacts described in prior slice summaries. That mismatch is the central fact the planner must work from. The roadmap says S07 should repair reviewer workflow regression and reconcile milestone evidence, but the actual codebase still lacks the reviewer queue/detail implementation, public actor routes, and repaired routed reviewer spec that earlier slices claim. 

Because of that drift, S07 should first re-establish trustworthy ground truth in code and then reconcile metadata. The slice owns or materially supports the remaining milestone closeout for **R006**, **R007**, **R014**, **R015**, and **R016**: real restricted reviewer access, reviewer state transitions/publication approval, clear state distinctions, durable moderated record flow, and a credible end-to-end proof. The immediate risk is not uncertainty about architecture; it is documentary overstatement versus the current repository state.

## Recommendation

Treat S07 as a **truth-reconciliation and recovery slice** with this order:

1. **Reconstruct current reality from code first** — do not trust prior summaries as implementation evidence. The current `front-end/src/app/features/dashboard/` area is still placeholder `home/analytics/settings` template UI, and the repo currently has no `reviewer-workflow.spec.ts`, no `case-detail.component.*`, no `reviewer-moderation.service.ts`, and no public-record feature tree.
2. **Repair the reviewer workflow in code second** — rebuild or restore the routed reviewer queue/detail workflow using the exact seams earlier research already identified: keep `privateGuard` authoritative, keep `AuthService` as the auth seam, and replace dashboard placeholders rather than layering over them.
3. **Only then reconcile closeout artifacts** — once code and verification are real again, update S06/S07 summaries, roadmap/requirements status, and milestone closeout language to reflect what was actually rerun and proved in this repository.

This is the only credible path because metadata reconciliation without code reconciliation would compound the existing evidence drift.

## Implementation Landscape

### Key Files

- `front-end/src/app/app.routes.ts` — real top-level route map in the repo. It still exposes only `''`, `/auth`, and `/dashboard`, with `/dashboard` guarded by `privateGuard`.
- `front-end/src/app/core/guards/auth.guard.ts` — still the authoritative auth boundary. `privateGuard` redirects anonymous users to `/auth/sign-in`; S07 should preserve this unchanged.
- `front-end/src/app/core/auth/data-access/auth.service.ts` — current auth seam is still simple Supabase pass-through (`signIn`, `signUp`, `session`, `signOut`) with no diagnostic state.
- `front-end/src/app/core/services/supabase.service.ts` — directly instantiates the client from checked-in environment values; no runtime-config seam exists in the current repo state.
- `front-end/src/environments/environment.ts` — currently contains live-looking Supabase URL and publishable key directly in source, contradicting the S06 task summary’s claimed runtime override seam.
- `front-end/src/environments/environment.development.ts` — same direct checked-in configuration pattern as production env.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts` — generic template sign-in flow that navigates to `/dashboard` on success; no diagnostic signals or reviewer-specific proof hooks yet.
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html` — still generic English auth template copy and a minimal server-error surface.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` — current dashboard child routes are still template placeholders: `home`, `analytics`, `settings`.
- `front-end/src/app/features/dashboard/layout/dashboard-layout.component.html` — reviewer workflow has not landed in the repo; this is still generic dashboard shell copy (`Dashboard`, `Home`, `Analytics`, `Settings`, `Welcome back!`).
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — still fake analytics/stats placeholder content, not a reviewer moderation queue.
- `front-end/src/app/features/dashboard/pages/home/home.component.spec.ts` — trivial create test only; useful as evidence that no routed reviewer proof currently exists in-repo.
- `.gsd/milestones/M001/slices/S03/S03-SUMMARY.md` — important as prior intent and forward intelligence, but no longer trustworthy as implementation evidence without code confirmation.
- `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md` — records a browser-only continuation proof and is now also mismatched with current code because `/actores` routes and related feature files are absent from this worktree.
- `.gsd/milestones/M001/slices/S06/tasks/T01-SUMMARY.md` and `T02-SUMMARY.md` — useful as recovery hints for what was meant to exist, especially around auth diagnostics and routed reviewer proof repair.
- `.gsd/milestones/M001/slices/S06/S06-SUMMARY.md` — placeholder only; one of the exact metadata artifacts S07 should replace after re-establishing real evidence.
- `.gsd/REQUIREMENTS.md` — still shows all active requirements as mapped and none validated. Given the code drift, this conservative state is closer to truth than the narrative slice summaries.
- `.gsd/STATE.md` — already points at S07 planning; update only after code/evidence reconciliation is real.

### Build Order

1. **Audit missing claimed surfaces against current repo**
   - Confirm absence/presence of the reviewer moderation service, routed reviewer spec, public actor records feature, and auth diagnostic seam.
   - This determines whether S07 is patching regressions or effectively redoing lost slice work.
2. **Restore the restricted reviewer workflow first**
   - Replace `dashboard-routing.ts` placeholder route map with reviewer routes.
   - Convert `pages/home/*` into the moderation queue and add a real case-detail route/component.
   - Add the reviewer moderation data-access/model layer before heavy template work so state transitions stay explicit.
3. **Restore reviewer verification second**
   - Add the routed reviewer proof using the existing Angular/Karma style from this repo.
   - Keep `privateGuard` real and stub auth/service seams in tests rather than weakening routes.
4. **Reconcile auth/runtime seam if needed**
   - Decide whether S07 should also reintroduce the S06 runtime-config/auth-diagnostics work, because current checked-in env files contradict the claimed secure/runtime seam.
   - If real reviewer proof depends on runtime config, this is a required precursor to any credible live closeout.
5. **Only after code/tests are green, rewrite closeout artifacts**
   - Replace `S06-SUMMARY.md` placeholder.
   - Write real S07 summary/assessment.
   - Update roadmap/requirements only from rerun evidence, not from inherited narrative.

### Verification Approach

- Code reality audit:
  - `find front-end/src/app -type f | sort`
  - confirm whether reviewer/public-record files actually exist before trusting prior summaries.
- Automated baseline from current repo:
  - `cd front-end && pnpm run build`
  - `cd front-end && pnpm test` or a named targeted script once S07 adds one.
- Reviewer workflow regression gate S07 should leave behind:
  - recommended named script: `cd front-end && pnpm run test:reviewer-moderation`
  - should cover anonymous `/dashboard` redirect, authenticated queue load, case detail route, visible status changes, and publication-save feedback.
- If public actor surface is restored as part of milestone reconciliation, also add/restore:
  - `cd front-end && pnpm run test:public-actor-records`
  - end-to-end proof command for intake → reviewer → public path.
- Live verification after code restoration:
  - anonymous `/dashboard` redirects to `/auth/sign-in`
  - real or explicitly documented configured reviewer sign-in reaches `/dashboard`
  - reviewer queue/detail workflow is operable in the running app
  - milestone metadata updates cite only the commands and browser checks actually rerun in this repo state

## Constraints

- Current repository state does **not** contain several files repeatedly referenced in S03–S06 summaries (`reviewer-workflow.spec.ts`, `case-detail.component.*`, `reviewer-moderation.service.ts`, public-record routes/services/components). Plan from the repo, not the prose.
- `privateGuard` in `front-end/src/app/core/guards/auth.guard.ts` is the only real restricted-route boundary and should remain authoritative.
- Angular test conventions in this repo are Jasmine/Karma-based (`ng test` via `front-end/package.json`), with simple standalone-component specs. New tests should match that pattern.
- The current checked-in environment files already contain Supabase values directly; if S07 reinstates secure/runtime auth configuration, it must deliberately replace this pattern rather than assume it already exists.

## Common Pitfalls

- **Reconciling documents before reconciling code** — this would formalize false completion evidence. Rebuild truth from the source tree first.
- **Assuming missing reviewer/public-record files are just moved** — the current `find` results show they are absent, not merely relocated.
- **Treating placeholder dashboard pages as acceptable “reviewer workflow” proof** — `home.component.html` is still generic stats/activity demo content and does not satisfy R007/R014.
- **Marking requirements validated from inherited summaries** — `REQUIREMENTS.md` should only change after rerun code/test/browser evidence in the present repo.

## Open Risks

- The repo may have lost large chunks of prior slice implementation, making S07 materially larger than a normal closeout slice.
- If real reviewer auth depends on Supabase state outside the repo, S07 may need both code restoration and operational setup before any final closeout claim is credible.
- Milestone closeout may need partial reclassification if all previously claimed S03–S06 behaviors cannot be reproduced quickly in the current worktree.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Angular/Karma test repair | `test` | available |
| Deep regression debugging | `debug-like-expert` | available |
