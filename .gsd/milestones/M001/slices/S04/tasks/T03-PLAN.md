---
estimated_steps: 4
estimated_files: 4
---

# T03: Close the slice with integrated build and live public-surface verification

**Slice:** S04 — Public actor records and accusation rollups
**Milestone:** M001

## Description

Finish S04 by proving the new service, routes, and pages compose in the real app. This task runs the targeted automated checks together, performs a live browser walkthrough of the public actor flow with demo/publication-candidate data, inspects diagnostics, and records closeout notes for S05. Relevant skills: `frontend-design` only for UI polish follow-up if verification reveals clarity issues.

## Steps

1. Run the dedicated S04 service and route specs together, then run `pnpm --dir front-end build`; fix any composition issues discovered across route wiring, imports, or test scripts before moving to live verification.
2. Start the Angular app locally and ensure seeded/demo publication-candidate data is available so `/actores` and at least one detail slug render meaningful content without relying on reviewer-only runtime state.
3. Use browser verification against the running app to confirm anonymous access, Spanish-first headings and status labels, accusation rollup rendering, and the absence of confidential/reviewer-only sections; explicitly check browser console and network logs stay clean during the walkthrough.
4. Write `.gsd/milestones/M001/slices/S04/S04-SUMMARY.md` capturing automated results, runtime proof, any demo-storage assumptions, known constraints handed to S05, and the observability surfaces a future agent should trust first.

## Must-Haves

- [ ] Targeted S04 automated verification and `front-end` build both pass together.
- [ ] The slice summary records live anonymous public-route proof, diagnostic cleanliness, and any remaining handoff constraints for S05.

## Verification

- `pnpm --dir front-end test -- --watch=false --include src/app/features/public-records/data-access/public-actor-records.service.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts && pnpm --dir front-end build`
- Browser assertions/log checks at `http://127.0.0.1:4200/actores` and one actor detail route confirming anonymous access, visible rollups/statuses, and no console/network failures.

## Observability Impact

- Signals added/changed: validated public-route UI states plus documented browser/diagnostic inspection path for the new feature.
- How a future agent inspects this: rerun the combined verification command, then use `/actores`, browser console/network logs, and the S04 summary’s noted storage/demo assumptions.
- Failure state exposed: integration drift across service/routes/build or runtime-only public-page failures becomes visible before S05 assembly work begins.

## Inputs

- `front-end/src/app/features/public-records/data-access/public-actor-records.service.spec.ts` — T01 proof target for grouping and redaction.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — T02 proof target for anonymous route wiring and rendering.
- S03 summary forward intelligence: public route proof should stay separate from reviewer auth shims and rely on bounded publication-candidate data only.

## Expected Output

- `.gsd/milestones/M001/slices/S04/S04-SUMMARY.md` — slice closeout notes with automated/runtime verification and handoff guidance.
- `front-end/src/app/features/public-records/...` — any final integration fixes required to make the new service/routes/pages pass together.
- `front-end` build/test state — green targeted S04 checks suitable for milestone progression.
