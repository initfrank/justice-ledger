# S03: Reviewer persistence to live moderation data — Research

**Date:** 2026-03-18

## Summary

S03 is a targeted follow-on to S02, not a greenfield investigation. The existing reviewer case-detail route already has live-read truthfulness, moderation/publication forms, and routed specs that exercise the UI. The missing piece is that reviewer writes still branch between live Supabase and demo/local storage via `hasConfiguredSupabase()`, and their write path returns raw persistence errors without the S01/S02-style truth telemetry contract. That leaves R031 and R032 only partially satisfied and risks reintroducing false confidence even though S02 removed read fallback.

Primary recommendation: treat reviewer writes the same way S02 now treats reviewer reads. Make Supabase the only authoritative main-path write source for moderation status and publication candidate persistence, expose a structured write-status contract in `ReviewerModerationService.telemetry()`, and keep the case-detail observability card visible for write success/failure. Verification should extend the existing `test:reviewer-moderation` gate rather than inventing a new command.

## Recommendation

Reuse the S02 truthfulness pattern directly in the reviewer write seam.

Specifically:
- Remove silent demo/local fallback from `updateModerationStatus()` and `savePublicationCandidate()` on the main reviewer path.
- Add explicit write telemetry for moderation/publication persistence, including source=`supabase`, fallbackDisabled, completedPhases, blockingPhase, lastAction, and redacted operator diagnostics for write failures.
- Preserve reload truth by proving that after a successful write, a fresh `loadCase()` / `loadQueue()` reflects the persisted moderation/publication state.
- Keep the current route-level observability surface in `case-detail.component.html`; extend it rather than adding a second ad hoc status UI.

This aligns with D009/D013/D014 and the S02 forward intelligence: if S03 adds optimistic/demo behavior that masks live write failure, it breaks the slice contract already established for reviewer reads.

## Implementation Landscape

### Key Files

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — main S03 seam. `updateModerationStatus()` and `savePublicationCandidate()` still branch to demo persistence when Supabase is absent, and the Supabase helpers (`persistModerationWithSupabase()`, `persistPublicationCandidateWithSupabase()`) use `.upsert(...).select('*').single()` without structured write-phase attribution. This file should own the S03 write contract and reload-stable persistence behavior.
- `front-end/src/app/features/dashboard/models/reviewer-moderation.model.ts` — telemetry contract currently models only read truth (`ReviewerLiveReadPhase`, `ReviewerLiveReadStatus`) plus high-level action fields. S03 likely needs additive write telemetry/types here so UI/tests can distinguish live write success from blocked write states without parsing thrown errors.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` — already binds forms to `saveModeration()` / `savePublicationSummary()` and renders telemetry summaries. Extend computed state here only as needed to surface write-phase truth using the existing observability card.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` — current observability card shows read telemetry and `lastAction`, plus success feedback banners. This is the right UI surface for explicit write source/failure/reload-stability signals.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — contract test anchor. Currently proves read success and blocked read attribution only. Add S03 service proof for successful live moderation/publication writes, explicit blocked write behavior, and reload-visible persisted state.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — routed UI proof anchor. Already clicks `[data-testid="save-moderation-button"]` and `[data-testid="save-publication-button"]`; extend assertions so the visible case-detail UI truthfully reports live write outcomes and survives reload/navigation.
- `front-end/package.json` — keep `pnpm --dir front-end run test:reviewer-moderation` as the named fast gate. S02 explicitly established this as authoritative downstream proof.

### Build Order

1. **Service contract first** in `reviewer-moderation.service.ts` + model types.
   - Highest-risk seam: prevent reviewer writes from degrading to demo/local behavior and define the telemetry vocabulary for write success/failure.
   - This unblocks both UI rendering and test updates.
2. **Service-spec proof next** in `reviewer-moderation.service.spec.ts`.
   - Prove live moderation write, live publication write, dependency-attributed failure, and reload-visible persistence before touching copy-heavy route assertions.
3. **Case-detail observability/UI update** in `case-detail.component.ts/.html`.
   - Reuse existing telemetry card and success/error surfaces; do not create a parallel write-status surface if the existing card can render it.
4. **Routed workflow proof last** in `reviewer-workflow.spec.ts`.
   - Assert visible live write truth, explicit failure/no-fallback wording, and that reloading or revisiting detail reflects persisted moderation/publication data.

### Verification Approach

- Fast gate: `pnpm --dir front-end run test:reviewer-moderation`
  - Extend service assertions to cover:
    - successful live moderation status write to `reviewer_moderation_records`
    - successful live publication candidate write to `publication_candidates`
    - explicit blocked write failure with dependency attribution / redacted diagnostics
    - post-write reload reading persisted moderation/publication state back through the live-read seam
  - Extend routed assertions to cover:
    - visible write truth on `/dashboard/cases/:caseToken`
    - no implied demo/local fallback on write failure
    - saved moderation/publication state still visible after route reload/navigation
- Slice build: `pnpm --dir front-end run build`

Observable runtime behavior to prove:
- Saving moderation updates `selectedCase`, queue item status, and telemetry in a way that says the write happened against Supabase, not demo storage.
- Saving publication candidate persists candidate data and corresponding moderation linkage/status, then remains visible after a fresh case load.
- If Supabase/config/RLS blocks the write path, the reviewer sees an explicit blocked live-write state and no demo/local replacement.

## Constraints

- `ReviewerModerationService` currently uses `.upsert(...).select('*').single()` for both write tables. As seen in S01, write and readback/RLS can diverge, so S03 should assume persistence and readback phases may fail differently and should be attributed separately.
- `loadCase()` currently treats a missing token as a blocked final-phase read (`publication-candidates-read`). S02 already flagged this as a fragility; S03 should avoid further blurring “not found after reload” with “dependency-blocked write/read”.
- Public-read slice S04 depends on `publication_candidates`, so S03 should preserve the current row shape (`actor_display_name`, `incident_summary`, `tags`, `review_status`, etc.) rather than inventing a parallel publication draft structure.

## Common Pitfalls

- **Reintroducing demo fallback on writes** — `updateModerationStatus()` and `savePublicationCandidate()` still use demo storage when Supabase is not configured. S03 should make that unacceptable on the main reviewer path, matching S02’s read contract.
- **Only proving optimistic local state** — current methods update `selectedCase`, queue, and feedback banners immediately after persistence returns. S03 must prove the data survives a fresh `loadCase()` / `loadQueue()`, not just that in-memory state changed.
- **Leaking confidential details in diagnostics** — S02 tests already assert that operator diagnostics do not expose contact data. Any new write-error diagnostics should keep the same redaction discipline.

## Open Risks

- The Supabase project may allow write but deny `.select('*').single()` readback on `reviewer_moderation_records` or `publication_candidates`, mirroring the intake RLS/readback split described in M002 context.
- `savePublicationCandidate()` currently performs two writes (publication candidate, then moderation record). If the second write fails after the first succeeds, S03 needs a truthful operator-visible contract for partial persistence rather than a generic error.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Angular / React-style UI performance patterns | `vercel-react-best-practices` | available |
| General web implementation quality | `best-practices` | available |
| Supabase | `supabase/agent-skills@supabase-postgres-best-practices` | none found locally; installable via `npx skills add supabase/agent-skills@supabase-postgres-best-practices` |
