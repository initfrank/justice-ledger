---
estimated_steps: 5
estimated_files: 5
---

# T03: Implement the live walkthrough harness and artifact the end-to-end proof

**Slice:** S05 — End-to-end Supabase proof and failure visibility
**Milestone:** M002

## Description

Exercise the real app entrypoints against the configured Supabase-backed environment and produce rerunnable evidence for R038. This task is the final assembly closure: it should extend the named verification command from T01 into a live walkthrough or browser harness that drives `/intake`, reviewer queue/detail and save flows, `/actores`, and `/actores/:slug`, then records whether each stage actually used the live path or blocked with explicit no-fallback diagnostics. Relevant installed skills: `agent-browser` for route-level live automation and `test` for keeping the harness aligned with existing proof expectations.

## Steps

1. Decide the harness shape under the existing `verify:end-to-end-live-supabase` command: either the script directly orchestrates the walkthrough or it shells into a browser-driven helper, but the package command must remain the single canonical entrypoint.
2. Drive the real route flow in order: submit one intake through `/intake`, confirm the resulting case appears on the reviewer side, persist moderation/publication changes with reload confirmation, then verify the published actor appears on `/actores` and resolves on `/actores/:slug`.
3. Use the existing route observability surfaces as assertion targets: intake success/failure telemetry, reviewer queue/detail source and write status, public list/detail source and blocked/no-fallback state. Prefer stable selectors or telemetry-bearing UI surfaces over brittle cosmetic text-only checks.
4. When the live loop is blocked mid-flow, keep the walkthrough truthful by capturing the blocking stage, fallback-disabled state, and redacted operator diagnostics rather than forcing the run to appear successful.
5. Emit artifact-quality output from the command — a readable step log, saved browser/debug output, or similarly rerunnable evidence — and finish by running `pnpm --dir front-end run build` so the slice still closes with app health intact.

## Must-Haves

- [ ] `verify:end-to-end-live-supabase` runs one actual assembled walkthrough against the real app entrypoints.
- [ ] The walkthrough checks intake, reviewer, moderation/publication persistence, and public list/detail visibility in sequence.
- [ ] If the live path blocks, the artifact output preserves phase-attributed no-fallback diagnostics instead of masking failure.
- [ ] Build verification still passes after the harness is added.

## Verification

- `pnpm --dir front-end run verify:end-to-end-live-supabase`
- `pnpm --dir front-end run build`
- Confirm the verification output clearly records the stage-by-stage outcome for intake, reviewer read/write, and public read.

## Observability Impact

- Signals added/changed: live walkthrough artifact/log output tied to existing route/service telemetry.
- How a future agent inspects this: rerun `pnpm --dir front-end run verify:end-to-end-live-supabase` and inspect its emitted proof artifacts plus the existing UI observability cards.
- Failure state exposed: the exact stage where the assembled live loop blocked, along with fallback-disabled and redacted diagnostic context.

## Inputs

- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — T01 canonical command contract and readiness checks.
- `front-end/src/app/end-to-end-publication-proof.spec.ts` — T02’s automated assembled proof contract, which defines what runtime evidence the walkthrough should mirror.
- `front-end/src/app/app.routes.ts` — real route entrypoints for `/intake`, reviewer routes, and public actor pages.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` and `front-end/src/app/features/public-records/pages/actor-records-list/actor-records-list.component.html` — existing observability surfaces to target during live verification.

## Expected Output

- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — live walkthrough orchestration with artifact-quality proof output.
- `front-end/package.json` — unchanged or lightly adjusted so the canonical command still points at the finished harness.
- Optional helper files under `front-end/scripts/` only if needed to keep the walkthrough maintainable without hiding the canonical entrypoint.
- Rerunnable proof artifacts/logging produced by the verification command for the assembled live loop.
