---
estimated_steps: 4
estimated_files: 3
---

# T03: Close the slice with build-safe reviewer verification

**Slice:** S02 — Reviewer live-read surface
**Milestone:** M002

## Description

Finish S02 by proving the reviewer live-read contract and UI compose cleanly under the project’s real build/test gates. This is a closeout task, not a new feature task: it should only tighten verification wiring, resolve integration regressions surfaced by the final pass, and leave behind a clear rerunnable proof surface for later slices.

## Steps

1. Re-check `front-end/package.json` so the reviewer verification command used by this slice is stable, named, and points at the updated service/routed reviewer tests rather than a stale or overly broad target.
2. Run `pnpm --dir front-end run test:reviewer-moderation` as the fast reviewer truthfulness gate and fix any remaining reviewer live-read regressions that still block the slice.
3. Run `pnpm --dir front-end run build` and resolve only reviewer-slice integration issues exposed by the build, keeping the scope bounded to the reviewer live-read surface.
4. Leave the codebase with both commands green and with the reviewer verification command acting as the authoritative rerunnable proof for downstream slices S03 and S05.

## Must-Haves

- [ ] The reviewer verification command is the clear fast gate for S02.
- [ ] `test:reviewer-moderation` passes with the new live-read truthfulness and failure-visibility assertions.
- [ ] `pnpm --dir front-end run build` passes without reviewer-slice regressions.

## Verification

- `pnpm --dir front-end run test:reviewer-moderation && pnpm --dir front-end run build`
- Confirm the final reviewer verification surface still exercises both success and blocked-live-read paths introduced in T01/T02.

## Inputs

- `front-end/package.json` — reviewer verification command wiring from T01.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` and `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — updated proof targets from T01/T02.

## Expected Output

- `front-end/package.json` — finalized reviewer verification command wiring if any closeout cleanup was needed.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` and/or `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — only minimal closeout adjustments required to keep the integrated gate green.

## Observability Impact

- Runtime signals remain centered on `ReviewerModerationService.telemetry()`, and this closeout task proves those signals survive the real reviewer verification/build gates without regressing source, fallback-disabled, completed-phases, blocking-phase, selected-case, publication-readiness, or operator diagnostic metadata.
- Future agents inspect this task through the named `pnpm --dir front-end run test:reviewer-moderation` gate, `pnpm --dir front-end run build`, and the reviewer service/routed specs that explicitly assert both successful live reads and blocked-live-read telemetry.
- The visible failure state that must remain true after this task is an explicit blocked reviewer live read showing the failing dependency phase plus redacted operator diagnostics, never an implied demo/local success path.
