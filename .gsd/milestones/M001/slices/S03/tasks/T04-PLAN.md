---
estimated_steps: 4
estimated_files: 3
---

# T04: Run live reviewer-flow verification and capture slice closeout wiring

**Slice:** S03 — Reviewer moderation workflow
**Milestone:** M001

## Description

Close the slice with real runtime proof and milestone metadata updates. This task should verify the assembled reviewer workflow in the running Angular app, document what passed, and update roadmap/requirements state so later slices inherit trustworthy forward intelligence instead of guessing what S03 actually delivered.

## Steps

1. Start the Angular app from the worktree and verify live browser behavior for both anonymous and authenticated reviewer flows: anonymous `/dashboard` redirect, authenticated queue landing, case detail opening, explicit status changes, and publication-ready summary updates.
2. During browser verification, check that confidential contact and evidence remain visually separated from report-core information and confirm there are no browser console errors or failed network requests.
3. Write `S03-SUMMARY.md` with concrete verification evidence, requirements advanced/validated, files changed, known limitations, and forward intelligence for S04/S05.
4. Update `.gsd/milestones/M001/M001-ROADMAP.md` and `.gsd/REQUIREMENTS.md` to reflect completed slice status and any requirements newly validated by the reviewer workflow proof.

## Must-Haves

- [ ] Live runtime verification proves the reviewer dashboard behavior, not just tests and build output.
- [ ] Slice summary and milestone metadata capture the actual proof produced and the handoff constraints for later slices.

## Verification

- Live browser walkthrough against `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200`
- `pnpm --dir ./front-end build`

## Observability Impact

- Signals added/changed: slice closeout records the canonical commands, browser-visible states, and demo storage surfaces future agents should trust for moderation diagnostics.
- How a future agent inspects this: read `S03-SUMMARY.md`, rerun the named commands, and use the documented runtime checks/URLs/UI states.
- Failure state exposed: summary and requirement notes should make any remaining gaps explicit instead of leaving milestone readiness ambiguous.

## Inputs

- `front-end/package.json` — named verification commands established by earlier tasks.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` and `reviewer-moderation.service.spec.ts` — automated proof to rerun before/alongside live checks.
- `.gsd/milestones/M001/M001-ROADMAP.md` and `.gsd/REQUIREMENTS.md` — milestone metadata that must reflect verified reviewer workflow completion.
- Prior task outputs: working reviewer moderation service, routed dashboard UI, and passing route/service tests.

## Expected Output

- `.gsd/milestones/M001/slices/S03/S03-SUMMARY.md` — runtime verification record and forward intelligence for later slices.
- `.gsd/milestones/M001/M001-ROADMAP.md` — S03 marked complete.
- `.gsd/REQUIREMENTS.md` — moderation-workflow requirements updated with validation status/notes where warranted.
