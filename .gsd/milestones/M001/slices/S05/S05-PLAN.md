# S05: End-to-end publication proof

**Goal:** Prove the assembled M001 flow works from anonymous Spanish-first intake through reviewer moderation/publication to anonymous bounded public actor display using the real app routes and canonical demo storage seams.
**Demo:** A verifier can submit a report through `/intake`, observe the issued JL token and separated demo storage writes, move the same case through `/dashboard/cases/:caseToken` into `justice-ledger.publication-candidates`, and then load `/actores` and `/actores/:slug` to see the bounded public actor record without confidential or reviewer-only details.

## Must-Haves

- Add a stable automated proof that exercises the real route chain `/intake` → reviewer case workflow → `/actores` against the shipped storage seams instead of seeding publication candidates up front.
- Preserve and prove the data boundary: intake creates core + confidential companion records, reviewer actions create moderation + publication candidate records, and the public surface reads only publication candidates.
- Capture live runtime/UAT evidence for the assembled flow, including the real anonymous dashboard redirect, any required reviewer shim distinction, and explicit checks that banned/confidential fields stay absent from the public DOM.
- Close the milestone metadata loop by updating S05 summary/requirements/roadmap state only after automated and live proof are complete.

## Proof Level

- This slice proves: final-assembly
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `front-end/src/app/end-to-end-publication-proof.spec.ts` passes via `cd front-end && pnpm run test:end-to-end-publication-proof`
- Existing guardrails still pass via `cd front-end && pnpm run test:intake-flow` and `cd front-end && pnpm run test:public-actor-records`
- Production assembly still builds via `cd front-end && pnpm run build`
- Live browser walkthrough proves `/intake` submission, anonymous `/dashboard` redirect, reviewer publication workflow, and anonymous `/actores` list/detail behavior against the four demo storage keys with explicit absence checks for confidential/reviewer-only strings
- Browser console/network diagnostics remain inspectable during the walkthrough, with any route-resolution, storage-transition, or publication/detail failure surfacing via JL token lookup state, status chips, or failed `/actores` resolution evidence

## Observability / Diagnostics

- Runtime signals: `justice-ledger.intake-reports`, `justice-ledger.intake-report-companions`, `justice-ledger.reviewer-moderation`, and `justice-ledger.publication-candidates` transition in order; route/page observability panels on intake and public actor pages remain available; reviewer/public success feedback and status chips surface state changes.
- Inspection surfaces: `front-end/src/app/end-to-end-publication-proof.spec.ts`, browser localStorage inspection, `/dashboard/cases/:caseToken`, `/actores`, `/actores/:slug`, and browser console/network logs during the walkthrough.
- Failure visibility: issued JL token, persisted moderation/publication state, public actor slug/detail resolution, router redirects, and any browser console/network errors identify which leg of the chain failed.
- Redaction constraints: do not expose or copy confidential contact details, evidence details, phone numbers, exact addresses, family clues, or witness/reviewer-only text into public assertions, summaries, or seeded publication data.

## Integration Closure

- Upstream surfaces consumed: `IntakeService` demo persistence + token issuance, dashboard case-detail moderation/publication forms, `ReviewerModerationService` publication-candidate handoff, `PublicActorRecordsService` publication-candidate-only read model, and `app.routes.ts` public/private route split.
- New wiring introduced in this slice: a dedicated assembled-route verification entrypoint/script, live walkthrough evidence tying the existing route trees together, and milestone closeout artifacts that record the final proof.
- What remains before the milestone is truly usable end-to-end: nothing if this slice’s automated proof, live walkthrough, and metadata closeout all pass.

## Tasks

- [x] **T01: Add an assembled route proof for intake-to-publication flow** `est:1h30m`
  - Why: R015 and R016 need a mechanical proof that the existing intake, moderation, and public seams work together as one chain, not as isolated slice-level tests.
  - Files: `front-end/src/app/end-to-end-publication-proof.spec.ts`, `front-end/package.json`, `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`, `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts`, `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts`
  - Do: Create a dedicated Angular routed spec that starts with empty demo storage, submits through the real `/intake` route, captures the issued JL token, verifies core vs companion persistence, drives the reviewer detail workflow for that same case token without the flaky `navigateByUrl()` component-cast pattern, saves moderation + publication candidate state, and finally asserts `/actores` and `/actores/:slug` resolve the new bounded actor record only from `justice-ledger.publication-candidates`. Add a stable `test:end-to-end-publication-proof` package script using the repo-safe `cd front-end && pnpm run ...` pattern. If small production code changes are required to make the routed proof interact reliably, keep them minimal and architectural: do not bypass the publication-candidate handoff or public read boundary.
  - Verify: `cd front-end && pnpm run test:end-to-end-publication-proof`
  - Done when: The new spec passes, proves the ordered storage chain across all four demo keys, and fails if confidential/reviewer-only strings leak into the public route assertions.
- [x] **T02: Re-run targeted guardrails and production build for the assembled chain** `est:45m`
  - Why: The new proof must not silently regress the previously validated anonymous-intake or public-record boundaries, and the assembled milestone still needs a shippable build signal.
  - Files: `front-end/src/app/intake/intake-flow.spec.ts`, `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts`, `front-end/src/app/end-to-end-publication-proof.spec.ts`, `front-end/package.json`
  - Do: Run the new S05 script plus the existing intake/public targeted scripts and the Angular production build from the worktree root using the stable `cd front-end && pnpm run ...` command style. If failures appear, fix the slice-owned wiring or spec expectations and re-run until the proof suite is green without weakening boundary assertions.
  - Verify: `cd front-end && pnpm run test:end-to-end-publication-proof && pnpm run test:intake-flow && pnpm run test:public-actor-records && pnpm run build`
  - Done when: The assembled proof, intake guardrail, public guardrail, and production build all complete successfully in the milestone worktree.
- [x] **T03: Capture live browser proof and close S05 milestone artifacts** `est:1h15m`
  - Why: S05 is a final-assembly slice, so it must end with runtime/UAT evidence and metadata updates that mark R015/R016 and the roadmap complete based on real behavior, not only automated tests.
  - Files: `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md`, `.gsd/REQUIREMENTS.md`, `.gsd/milestones/M001/M001-ROADMAP.md`, `.gsd/STATE.md`
  - Do: Start the Angular app, clear the four demo storage keys, and perform a real browser walkthrough that proves anonymous `/intake`, anonymous `/dashboard` redirect, the reviewer publication workflow using the documented browser-only shim distinction if still required, and anonymous `/actores` list/detail rendering of the newly published actor record. Record the exact storage transitions, visible status labels, and public absence checks for confidential/reviewer-only content. Then write the S05 summary, update R015 and R016 validation text (and any supported active requirements that become validated through the assembled proof), mark S05 complete in the roadmap, and refresh `.gsd/STATE.md` to reflect milestone status.
  - Verify: Browser assertions/log checks for the live walkthrough plus manual inspection of the updated milestone artifacts
  - Done when: The live runtime proof is documented in `S05-SUMMARY.md`, owned requirements reflect execution-backed validation, the roadmap shows S05 complete, and state metadata points to post-planning execution/closeout rather than pending S05 planning.

## Files Likely Touched

- `front-end/src/app/end-to-end-publication-proof.spec.ts`
- `front-end/package.json`
- `.gsd/milestones/M001/slices/S05/S05-SUMMARY.md`
- `.gsd/REQUIREMENTS.md`
- `.gsd/milestones/M001/M001-ROADMAP.md`
- `.gsd/STATE.md`
