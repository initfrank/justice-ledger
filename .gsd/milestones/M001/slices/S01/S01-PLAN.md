# S01: Anonymous intake foundation

**Goal:** Establish an executable slice plan that delivers a Spanish-first anonymous intake path, structured report submission, and private case-token issuance without coupling the reporter flow to reviewer/admin authentication. Because T01 proved the current repository state is metadata-only, the remaining work must first restore the real application source before S01 implementation can continue.
**Demo:** In the real app, after the missing application source is restored into this worktree, a public visitor opens the anonymous intake route without logging in, submits a structured Spanish-first report plus narrative, and receives a private case token while restricted reviewer routes remain auth-gated.

## Must-Haves

- Anonymous intake is exposed on a public route outside reviewer/admin auth guards, directly advancing R001.
- Intake captures structured incident fields plus a freeform narrative in a calm Spanish-first UX, directly advancing R002 and R013.
- Successful anonymous submission persists and returns a private case token for later continuity, directly advancing R004.
- Slice verification produces executable proof that the public/restricted boundary, intake contract, and token issuance all work in the real app, contributing S01 support to R016.
- The real application source is present in this worktree before any implementation task claims route, persistence, or runtime proof.

## Proof Level

- This slice proves: integration
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- Repository restoration verification proves the real app source now exists in this worktree and identifies the concrete route/auth/persistence files used for S01.
- `front-end/src/app/intake/intake-flow.spec.ts` (or the project’s closest existing test location) proves anonymous route access, structured payload handling, and token issuance without normal user auth.
- `pnpm --dir front-end test -- --runInBand intake-flow` (or project-native equivalent captured in the task output) passes for the anonymous intake contract checks once the app source exists.
- `pnpm --dir front-end start` followed by a browser-driven check proves a public user can reach the intake page without login and, after submission, sees a Spanish-first success state containing a private case token.
- Reviewer/admin routes still redirect or deny unauthenticated public access during the same verification run.

## Observability / Diagnostics

- Runtime signals: anonymous submission success/failure state, generated case token display/response shape, and auth-guard behavior for restricted routes.
- Inspection surfaces: discovered application route/auth files, intake form/service tests, browser-visible success state, and any Supabase/local persistence path used for report creation.
- Failure visibility: missing restored app files, route guard rejection, submission validation errors, backend write failure surfaced in UI/test output, and missing token in the success state.
- Redaction constraints: no reporter account creation, no public leakage of sensitive contact/evidence fields, and no secret values embedded in logs or screenshots.

## Integration Closure

- Upstream surfaces consumed: restored Angular standalone routing, current auth guard/auth service used for restricted areas, and current data persistence path for application records once the real source is present in this worktree.
- New wiring introduced in this slice: public anonymous intake route, intake form + submission service contract, token generation/storage on create, and success-state presentation.
- What remains before the milestone is truly usable end-to-end: S02 evidence/confidential-contact segregation, S03 reviewer moderation workflow, S04 bounded public actor records, and S05 assembled end-to-end proof.

## Tasks

- [x] **T01: Materialize the application source tree and lock the anonymous/public boundary** `est:45m`
  - Why: Research found this worktree is currently metadata-only, so execution must first restore or confirm the real app files before any feature work. The first implementation increment should then prove the highest-risk requirement boundary: anonymous intake exists on a public route and does not inherit reviewer/admin auth assumptions.
  - Files: `front-end/package.json`, `front-end/src/app/app.routes.ts`, `front-end/src/app/core/auth/*`, `.gsd/milestones/M001/slices/S01/S01-RESEARCH.md`
  - Do: Materialize or sync the missing application source into this worktree; confirm the real Angular entry files exist; then add or wire a dedicated anonymous intake route outside reviewer/admin guards while preserving auth enforcement on restricted routes. If exact file names differ, update the task output with the discovered equivalents rather than inventing parallel structure.
  - Verify: `find . -maxdepth 8 -type f | sort | head -500` shows the app tree is present, plus a project-native route/auth test or targeted check proves the intake route is reachable without login while restricted routes remain protected.
  - Done when: The worktree contains the real app source, the plan’s route target files are concretely identified, and the public/restricted route boundary is implemented and verified rather than assumed.
- [x] **T02: Restore the real application source into this worktree and re-establish concrete S01 seams** `est:45m`
  - Why: T01 proved the remaining slice work cannot execute because the promised Angular/Supabase application source is missing from the worktree and from reachable refs. S01 must first be re-grounded in the real app before any intake implementation resumes.
  - Files: `front-end/package.json`, `front-end/src/app/app.routes.ts`, `front-end/src/app/core/auth/*`, `supabase/*` or discovered equivalents, `.gsd/milestones/M001/slices/S01/tasks/T02-PLAN.md`
  - Do: Restore, import, or otherwise materialize the intended application source into this worktree using the project’s real source-of-truth; verify the concrete route, auth, and persistence files now exist; and record any path deviations from the original plan so subsequent tasks extend discovered files rather than assumed ones.
  - Verify: Repository inventory commands show the app tree is now present, and targeted file inspection identifies the real routing/auth/persistence seams S01 will modify.
  - Done when: The worktree contains the real application source needed for S01, the concrete implementation files are identified, and downstream feature work can proceed without inventing a replacement scaffold.
- [x] **T03: Implement Spanish-first structured intake submission with token issuance on the restored app** `est:1h`
  - Why: Once T02 restores the actual app source, S01 can deliver its core user value by capturing structured incident data plus narrative in Spanish and creating reports with token-only continuity.
  - Files: `front-end/src/app/intake/*`, `front-end/src/app/shared/models/*`, `front-end/src/app/services/*`, `supabase/*` or discovered equivalents, `.gsd/milestones/M001/slices/S01/tasks/T03-PLAN.md`
  - Do: Build the intake form and submission path using the restored app structure; include structured incident fields plus freeform narrative; keep copy Spanish-first and serious in tone; create the report through the real persistence path; generate and persist a private case token at submission time; and render a success state that instructs the reporter to save the token privately.
  - Verify: A focused automated test file covers the submission contract and returned token, and a live browser/manual run submits a report from the public intake page and shows a Spanish-first success state containing the token.
  - Done when: Anonymous submission works end-to-end through the real write path, the response/success state contains a private token, and no normal public account is required anywhere in the flow.
- [x] **T04: Add slice-level proof and handoff diagnostics for the restored anonymous intake flow** `est:45m`
  - Why: After T02 and T03, S01 still needs durable proof for executors and downstream slices, especially because this milestone depends on preserving the anonymous/restricted boundary and token continuity under change.
  - Files: `front-end/src/app/intake/intake-flow.spec.ts`, `front-end/e2e/*` or equivalent test path, `.gsd/milestones/M001/slices/S01/tasks/T04-PLAN.md`
  - Do: Add or finalize automated coverage for anonymous route access, structured payload validation, Spanish-first success copy, and token issuance; record the exact verification command used by the repo; and document any discovered observability hooks or failure surfaces future slices should preserve when they add evidence, moderation, and publication behavior.
  - Verify: The named automated intake test passes, and an explicit runtime/browser verification log confirms public access, successful submission, visible token, and continued auth protection on restricted pages.
  - Done when: S01 has stable executable proof, downstream agents can rerun it without rediscovering the flow, and the slice can be considered integration-complete for its owned requirements.

## Files Likely Touched

- `front-end/package.json`
- `front-end/src/app/app.routes.ts`
- `front-end/src/app/core/auth/*`
- `front-end/src/app/intake/*`
- `front-end/src/app/services/*`
- `front-end/src/app/shared/models/*`
- `supabase/*`
- `front-end/src/app/intake/intake-flow.spec.ts`
- `.gsd/milestones/M001/slices/S01/S01-REPLAN.md`
- `.gsd/milestones/M001/slices/S01/tasks/T02-PLAN.md`
- `.gsd/milestones/M001/slices/S01/tasks/T03-PLAN.md`
- `.gsd/milestones/M001/slices/S01/tasks/T04-PLAN.md`
