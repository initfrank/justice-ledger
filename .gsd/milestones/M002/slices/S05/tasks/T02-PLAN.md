---
estimated_steps: 5
estimated_files: 5
---

# T02: Expand automated proof to cover assembled success and blocked no-fallback truth

**Slice:** S05 — End-to-end Supabase proof and failure visibility
**Milestone:** M002

## Description

Turn the current cross-slice proof from a blocked-only regression into the automated contract for the assembled loop. This task should preserve the blocked/no-fallback guarantees from S01-S04 while adding explicit success-path assertions that reflect the end-to-end composition of intake, reviewer, and public seams. The goal is not to fake a real live browser run inside Angular unit tests; it is to make the proof files name the assembled contract clearly and catch regressions in how the surfaces report success versus blocked live-path failure. Relevant installed skill: `test`.

## Steps

1. Read the existing proof targets — `front-end/src/app/end-to-end-publication-proof.spec.ts`, `front-end/src/app/intake/intake-flow.spec.ts`, `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`, and `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — and keep their established Angular/Jasmine/Karma style.
2. Reframe `front-end/src/app/end-to-end-publication-proof.spec.ts` as the assembled S05 boundary: preserve blocked/no-fallback assertions for R035/R037 and add success-oriented expectations that describe how a completed intake→reviewer→publication→public chain should surface truthful telemetry/status at each stage.
3. Update any supporting routed specs only where needed so they continue to prove the underlying surface contracts S05 depends on: intake live-write truth, reviewer live read/write reload truth, and public live-read truth.
4. Keep assertions anchored to authoritative telemetry/status fields (`fallbackDisabled`, `blockingPhase`, `completedPhases`, `writeStatus`, `readbackStatus`, `liveReadStatus`, `liveWriteStatus`, `source`, `lastAction`, redacted diagnostics) rather than cosmetic copy alone.
5. Make the targeted verification command in the slice plan pass exactly as written, with real assertions in the named files instead of broad or indirect command coverage.

## Must-Haves

- [ ] `front-end/src/app/end-to-end-publication-proof.spec.ts` explicitly covers both blocked no-fallback truth and the assembled success contract.
- [ ] Supporting spec updates preserve the upstream intake/reviewer/public seam expectations S05 depends on.
- [ ] The targeted proof command passes using the real named files from the slice verification section.

## Verification

- `pnpm --dir front-end test --watch=false --include src/app/end-to-end-publication-proof.spec.ts --include src/app/intake/intake-flow.spec.ts --include src/app/features/dashboard/reviewer-workflow.spec.ts --include src/app/features/public-records/public-actor-records.routes.spec.ts`
- Confirm the assertions mention authoritative source/status/failure telemetry, not only generic success/failure copy.

## Observability Impact

- Signals added/changed: automated proof coverage for assembled-loop telemetry and blocked-phase visibility.
- How a future agent inspects this: run the targeted spec command and read the failing assertion in the named proof file corresponding to the broken stage.
- Failure state exposed: regressions that reintroduce silent fallback, lose phase attribution, or stop surfacing live success across the assembled loop.

## Inputs

- `front-end/src/app/end-to-end-publication-proof.spec.ts` — current blocked-only cross-slice proof boundary that S05 must extend.
- `front-end/src/app/intake/intake-flow.spec.ts` — authoritative intake route-level truthfulness proof.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — authoritative reviewer route-level truthfulness and reload-persistence proof.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — authoritative public route-level truthfulness proof.
- T01 output — the named `verify:end-to-end-live-supabase` contract this automated proof should complement.

## Expected Output

- `front-end/src/app/end-to-end-publication-proof.spec.ts` — S05 assembled proof file covering success and blocked no-fallback truth.
- `front-end/src/app/intake/intake-flow.spec.ts` — updated only if needed to keep intake proof aligned with the assembled end-to-end contract.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — updated only if needed to keep reviewer proof aligned with the assembled end-to-end contract.
- `front-end/src/app/features/public-records/public-actor-records.routes.spec.ts` — updated only if needed to keep public proof aligned with the assembled end-to-end contract.
