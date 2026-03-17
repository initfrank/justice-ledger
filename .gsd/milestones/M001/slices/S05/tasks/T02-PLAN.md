---
estimated_steps: 4
estimated_files: 4
---

# T02: Re-run targeted guardrails and production build for the assembled chain

**Slice:** S05 — End-to-end publication proof
**Milestone:** M001

## Description

Confirm the new assembly proof did not break previously validated route boundaries and that the real Angular app still builds. Load the `test` skill before execution so command choices and failure triage follow the project’s existing verification style.

## Steps

1. Run the slice-owned assembled proof with `cd front-end && pnpm run test:end-to-end-publication-proof` and confirm it still passes after any final cleanup from T01.
2. Re-run the existing boundary guardrails with `cd front-end && pnpm run test:intake-flow` and `cd front-end && pnpm run test:public-actor-records` so anonymous intake behavior and public read-boundary behavior remain intact.
3. Run `cd front-end && pnpm run build` from the worktree root to verify the shipped app still compiles after the S05 additions.
4. If any command fails, fix the slice-owned spec or wiring, re-run the affected command set, and capture the final passing command list for the summary task.

## Must-Haves

- [ ] Verification uses the repo-safe `cd front-end && pnpm run ...` command pattern documented in `KNOWLEDGE.md`.
- [ ] The final verification set covers the new assembly proof, prior intake/public guardrails, and production build in one milestone worktree.

## Verification

- `cd front-end && pnpm run test:end-to-end-publication-proof && pnpm run test:intake-flow && pnpm run test:public-actor-records && pnpm run build`
- Final results show all four commands succeed without weakening the boundary assertions introduced in earlier slices.

## Observability Impact

- Signals added/changed: none in product runtime; this task confirms the authoritative automated inspection surfaces remain green together.
- How a future agent inspects this: rerun the four commands from the milestone worktree and compare failures to the corresponding spec/build surface.
- Failure state exposed: whether regressions are isolated to intake, assembled moderation/publication flow, public record boundary, or production compilation.

## Inputs

- `front-end/package.json` — should already contain the new S05 script from T01 plus prior targeted scripts.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — new assembly proof to gate the slice.
- `front-end/src/app/intake/intake-flow.spec.ts` — intake/auth guardrail.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — public-route/redaction guardrail.

## Expected Output

- `front-end/src/app/end-to-end-publication-proof.spec.ts` — still passing under the final verification set.
- `front-end/package.json` — verified command entrypoints used for slice closeout.
