# M001/S05 — Research

**Date:** 2026-03-17

## Summary

S05 is a targeted integration-proof slice, not a new product-surface slice. The core anonymous intake seam already exists in `IntakeService` and the routed proof in `intake-flow.spec.ts`; the reviewer moderation seam already exists in `ReviewerModerationService` plus `home`/`case-detail`; and the bounded public display seam already exists in `PublicActorRecordsService` plus the `/actores` routes. The remaining gap for R015 and R016 is to prove these seams work together as one assembled chain backed by the real app’s live state model.

Because checked-in Supabase credentials are still placeholders, the reliable end-to-end proof path is the established demo/localStorage fallback, not a fake “real auth” claim. The safest implementation is to drive the same storage seams the shipped app already uses: submit via the real `/intake` path so `justice-ledger.intake-reports` and `justice-ledger.intake-report-companions` are created, open the shipped reviewer UI on `/dashboard/cases/:caseToken` to create or advance moderation state and a `publication_candidate`, then verify the anonymous `/actores` surface renders the bounded actor record from `justice-ledger.publication-candidates` without touching confidential stores.

## Recommendation

Treat S05 as an assembly-and-proof slice with three deliverables: a stable automated integration proof, a live browser walkthrough/UAT, and milestone metadata closeout. Reuse the existing Angular/Karma route-testing pattern from `intake-flow.spec.ts` and `public-actor-records.routes.spec.ts` rather than inventing Playwright or service-only coverage. The best new automated asset is a dedicated end-to-end-ish routed spec and matching package script that exercises `/intake` → `/dashboard/cases/:caseToken` → `/actores/:slug` across the real app routes while inspecting the canonical demo storage keys between steps.

Do not bypass the chain by seeding `justice-ledger.publication-candidates` directly at the start of the proof. S04 explicitly warned that S05 must preserve the architecture by driving data into `publication_candidates`, not pretending the flow is integrated. The proof should show: intake writes only core + companions, reviewer actions add moderation + publication candidate state, and public routes read only publication candidates. That is the core record-chain evidence required by R015 and the milestone-level assembly proof required by R016.

## Implementation Landscape

### Key Files

- `front-end/src/app/intake/data-access/intake.service.ts` — Canonical anonymous submission seam. In demo mode it writes core rows to `justice-ledger.intake-reports` and confidential/evidence companions to `justice-ledger.intake-report-companions`. `buildCreatePayload()` and `persistLocally()` define the exact record-chain start that S05 should verify rather than re-creating.
- `front-end/src/app/intake/intake-flow.spec.ts` — Existing route-level proof for anonymous `/intake` plus dashboard auth gating. This is the best pattern to copy for S05’s assembled spec: `RouterTestingHarness`, Spanish locale registration, route assertions, and service/storage seam verification in one test.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — Canonical moderation/publication seam. Reads intake core + companions, maintains `justice-ledger.reviewer-moderation`, and writes bounded publication rows to `justice-ledger.publication-candidates`. `savePublicationCandidate()` is the authoritative handoff into the public surface.
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — Defines the exact statuses and `PublicationCandidateRecord` shape that must remain intact through the assembled proof. S05 should preserve `ready-for-publication` / `published` semantics instead of inventing a special status for testing.
- `front-end/src/app/features/dashboard/pages/home/home.component.ts` — Real reviewer queue entry page used under `/dashboard` and `/dashboard/queue`. Loads queue state from `ReviewerModerationService` and exposes queue status breakdown signals that can be asserted in a routed proof or live browser walkthrough.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — Real reviewer case workflow page. Owns `moderationForm`, `publicationForm`, `saveModeration()`, and `savePublicationSummary()`. This is the natural assembly point for turning an intake case token into a publication candidate.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — Existing routed moderation proof, but it has a known failing detail-action test because it assumes `RouterTestingHarness.navigateByUrl()` returns a directly form-bearing component instance. S05 should not use this flaky suite as its release gate without repairing or isolating it.
- `front-end/src/app/features/public-records/data-access/public-actor-records.service.ts` — Canonical bounded public read seam. Reads only `publication_candidates` / `justice-ledger.publication-candidates`, filters to `ready-for-publication` and `published`, groups by normalized actor identity, and never touches intake/core/confidential storage.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — Existing anonymous route proof for `/actores` and `/actores/:slug`. Good template for the last leg of S05: anonymous access, visible Spanish labels, no reviewer UI leakage.
- `front-end/src/app/app.routes.ts` — Assembled router boundary: `/intake` is public, `/dashboard` remains `privateGuard` protected, and `/actores` is a sibling unauthenticated route tree. S05 should verify this split stays intact while proving the whole path.
- `front-end/package.json` — Current stable commands: `test:intake-flow`, `test:reviewer-moderation`, `test:public-actor-records`, and `build`. S05 likely needs a dedicated script such as `test:end-to-end-publication-proof` so verification does not depend on the flaky reviewer routed suite.
- `.gsd/milestones/M001/slices/S03/tasks/T04-SUMMARY.md` — Authoritative forward intelligence for reviewer runtime proof. Important constraint: placeholder Supabase credentials required a browser-only auth shim after first proving the real anonymous redirect. S05 should inherit that constraint explicitly instead of over-claiming reviewer auth proof.
- `.gsd/milestones/M001/slices/S04/S04-SUMMARY.md` — Authoritative forward intelligence for the public leg. Critical instruction: preserve the public read boundary and prove integration by driving data into `publication_candidates`, not by bypassing it.
- `.gsd/REQUIREMENTS.md` — S05 owns R015 and R016 and supports R007/R008/R009/R010/R014. Closeout work must update validation for the active S05-owned requirements once the assembled proof is real.
- `.gsd/milestones/M001/M001-ROADMAP.md` — Milestone slice status should be updated when S05 closes, and the summary should reflect that the final integrated acceptance path was proven against live behavior.

### Build Order

1. **Create the assembled automated proof first** — add a new routed spec dedicated to the full chain and a dedicated package script. This is the slice’s highest-value artifact because it can validate the record chain mechanically and avoids repeating exploratory browser work.
2. **Repair or avoid the flaky reviewer routed pattern deliberately** — if the new spec needs to interact with `CaseDetailComponent`, do not repeat `reviewer-workflow.spec.ts`’s broken assumption that `navigateByUrl()` returns a component instance with forms. Either query the routed DOM and trigger actions through the actual page, or instantiate/obtain the concrete component safely. The known failure is at `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts:334` and `:348`, where the spec casts the harness return to an object with `moderationForm`.
3. **Run targeted automated verification plus build** — use the stable repo-safe command pattern from `KNOWLEDGE.md`: `cd front-end && pnpm run <script>`. Avoid the `pnpm --dir ... test -- --watch=false` form.
4. **Perform live browser assembly verification** — start the Angular app, clear the four demo storage keys, submit a real intake report, use the reviewer UI/shim to publish a bounded actor record, then verify the anonymous `/actores` list/detail reflects it and that confidential data stays absent.
5. **Update milestone artifacts last** — write `S05-SUMMARY`, update `.gsd/REQUIREMENTS.md` validation for R015/R016, and mark S05 complete in `.gsd/milestones/M001/M001-ROADMAP.md` only after automated + live proof are captured.

### Verification Approach

- Automated slice proof should cover all three seams in order:
  - `/intake` submission yields a visible `JL-...` token and writes only core data to `justice-ledger.intake-reports` plus confidential/evidence data to `justice-ledger.intake-report-companions`.
  - Reviewer workflow loads the same case token, persists moderation state under `justice-ledger.reviewer-moderation`, and saves a bounded publication row under `justice-ledger.publication-candidates`.
  - Anonymous `/actores` or `/actores/:slug` resolves the new public record from `justice-ledger.publication-candidates`, showing visible status labels while excluding reviewer/confidential strings.
- Stable commands:
  - `cd front-end && pnpm run test:intake-flow`
  - `cd front-end && pnpm run test:public-actor-records`
  - `cd front-end && pnpm run build`
  - plus a new S05-specific command, ideally `cd front-end && pnpm run test:end-to-end-publication-proof`
- Live runtime proof should inspect these exact demo storage surfaces after each stage:
  - `justice-ledger.intake-reports`
  - `justice-ledger.intake-report-companions`
  - `justice-ledger.reviewer-moderation`
  - `justice-ledger.publication-candidates`
- Browser-visible checkpoints:
  - `/intake` remains anonymous and Spanish-first, and the success card shows the issued token.
  - `/dashboard` still redirects anonymously to `/auth/sign-in` before any shim is applied.
  - Reviewer queue/detail show the submitted case, moderation status change, and publication-summary success feedback.
  - `/actores` and `/actores/:slug` show the new actor record with `Publicado` or `Listo para publicación` labels, actor name, city/region, and accusation summary/rollup.
  - Public DOM excludes `Contacto seguro`, `Evidencia y referencias`, phone numbers, exact address fragments, family clues, and reviewer action text like `No publicar`.

## Constraints

- Placeholder Supabase credentials mean the credible S05 proof path is demo/localStorage-backed; reviewer UI may still need the temporary browser-session shim already documented in S03 after first proving the real anonymous auth redirect.
- The public read boundary is non-negotiable: `PublicActorRecordsService` reads only `publication_candidates` / `justice-ledger.publication-candidates`. S05 must preserve this instead of reading raw intake or companions directly.
- The repository’s Windows harness does not reliably support the plan-style `pnpm --dir front-end test -- --watch=false ...` form; use `cd front-end && pnpm run ...` scripts.

## Common Pitfalls

- **Bypassing the integrated chain by seeding publication candidates upfront** — this proves S04 again, not S05. Start with the real intake route and let reviewer actions create the publication candidate.
- **Depending on the current reviewer routed suite as the main release gate** — `reviewer-workflow.spec.ts` has a known harness/component-instance failure in the detail-action test. Either fix that seam explicitly or add a separate S05 spec/script that does not inherit the fragility.
- **Leaking confidential fields into the public proof narrative** — the milestone requires evidence that confidential companions stay on their own path. Verify storage separation and absence on `/actores`, not just visible success states.

## Open Risks

- If S05 tries to prove full reviewer authentication without configured Supabase credentials, the slice can stall on environment limitations instead of proving the record chain. Preserve the documented “real anonymous redirect + browser-only reviewer shim” distinction unless credentials are added.
- If the assembled proof relies on actor grouping across multiple reports, normalized-string grouping in `PublicActorRecordsService` can create noise. A single-report publication proof is safer unless the slice explicitly wants to validate rollups too.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Angular/Karma routed verification | `test` | available |
