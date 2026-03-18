# S03: Reviewer persistence to live moderation data — UAT

**Milestone:** M002
**Written:** 2026-03-18

## UAT Type

- UAT mode: artifact-driven
- Why this mode is sufficient: The slice plan explicitly sets real runtime and human UAT to not required, and the shipped proof is the passing reviewer service/routed gate plus a green production build that together cover live-write truth, blocked-write telemetry, and reload-visible persistence.

## Preconditions

- From the repo root, install dependencies already used by the slice (`pnpm install` if not current).
- The working tree contains the S03 changes.
- Run from the repo root without changing directories externally.
- Reviewer proof commands are available:
  - `pnpm --dir front-end run test:reviewer-moderation`
  - `pnpm --dir front-end run build`
- No live Supabase credentials or running dev server are required for this UAT because S03 is proven through service/routed verification rather than browser runtime.

## Smoke Test

Run `pnpm --dir front-end run test:reviewer-moderation`.

Expected: Karma finishes with `TOTAL: 12 SUCCESS`, proving the reviewer persistence gate is green before doing deeper inspection.

## Test Cases

### 1. Successful moderation save persists and survives reload

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the service spec covering reviewer moderation save success passes.
3. Confirm the routed reviewer workflow spec covering revisit/reload behavior passes.
4. **Expected:** The gate proves moderation status changes write through the live reviewer save seam, then reload through the live-read seam and remain visible after refresh/revisit rather than only in component memory.

### 2. Successful publication-candidate save preserves the row shape S04 needs

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Inspect the passing publication-candidate service proof in `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` if needed.
3. Confirm the case-detail routed proof still passes after publication save assertions.
4. **Expected:** Publication-candidate edits persist through the live Supabase-oriented save contract, keep the persisted row shape expected by downstream public-read work, and remain visible after reload.

### 3. Blocked live writes show explicit no-fallback failure state

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the blocked-write service assertions pass.
3. Confirm the routed case-detail blocked-write assertions pass in `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`.
4. **Expected:** Reviewer save failures render truthful blocked state with no silent demo/local fallback, including the failing phase, fallback-disabled messaging, and structural/redacted operator diagnostics.

### 4. Partial persistence remains inspectable instead of pretending success

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the service proof for partial persistence or readback failure passes.
3. **Expected:** If the initial write succeeds but readback/reload confirmation fails later, telemetry reports a partial write outcome with completed phases and a blocking phase instead of reporting full success.

### 5. Slice composes safely in the production build

1. Run `pnpm --dir front-end run build`.
2. Note any warnings.
3. **Expected:** The Angular build exits successfully. Existing bundle/CSS budget warnings may still appear, but there should be no reviewer-persistence build failure.

## Edge Cases

### Missing reviewer write context or Supabase readiness

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the missing-client or missing-config write-path assertions pass.
3. **Expected:** The save contract blocks before any fake fallback path, telemetry stays truthful about the blocked live-write condition, and the routed/service proof shows inspectable no-fallback diagnostics.

### Post-write confirmation switches from row readback to dataset reload

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. If investigating failures, inspect `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` fixture ordering.
3. **Expected:** Direct write/readback calls can use single-row fixtures, but once the service re-enters `readReviewerDatasetFromSupabase()` for queue/detail confirmation, fixtures must switch back to dataset arrays or the persistence proof is invalid.

## Failure Signals

- `pnpm --dir front-end run test:reviewer-moderation` exits non-zero.
- The reviewer gate no longer reports `TOTAL: 12 SUCCESS`.
- Save-path specs regress to optimistic success without explicit reload confirmation.
- Routed reviewer specs stop finding blocked-write or write-state observability content on case detail.
- Build fails, or reviewer-persistence changes introduce new compile/runtime errors.

## Not Proven By This UAT

- This UAT does not prove public actor list/detail pages consume the persisted `publication_candidates`; that is S04.
- This UAT does not prove one full live intake → moderation → publication loop against the real Supabase project; that is S05.

## Notes for Tester

The most trustworthy diagnostics for this slice are the named reviewer gate and the reviewer telemetry contract. If the gate fails after future changes, inspect these first:
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`
- `ReviewerModerationService.telemetry()` in `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`

Also note the important fixture rule established by S03: post-write confirmation is a reload through the live-read seam, so test doubles must switch from single-row write responses back to dataset arrays at that point.
