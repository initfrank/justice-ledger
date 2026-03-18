---
estimated_steps: 5
estimated_files: 3
---

# T02: Surface live write truth and reload persistence on case detail

**Slice:** S03 — Reviewer persistence to live moderation data
**Milestone:** M002

## Description

Expose the service’s reviewer live-write truth contract on the actual case-detail route. This task keeps the component thin but makes `/dashboard/cases/:caseToken` clearly show whether moderation/publication saves hit live Supabase or were blocked, while preserving the project’s redaction boundary for confidential contact data and proving that saved state survives route reload/navigation. Relevant skills for executors: `best-practices` for user-visible failure messaging and `vercel-react-best-practices` for keeping component state derived from the service seam rather than duplicated ad hoc UI state.

## Steps

1. Update `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` so it consumes the richer reviewer write telemetry from T01 during `saveModeration()`, `savePublicationSummary()`, and follow-up reload flows without re-deriving live-write state inside the component.
2. Revise `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` so the existing observability card and save feedback surfaces present live source, fallback-disabled state, completed write phases, blocking phase, `lastAction`, and no-fallback blocked-write wording for moderation/publication actions.
3. Keep the redaction boundary intact: reviewer-visible diagnostics must stay structural and must not expose confidential contact content or other sensitive intake details while still telling the operator which write phase failed.
4. Refresh `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` so routed reviewer tests assert the visible live-write indicator on successful saves, the explicit blocked-live-write state on failure, and reload/revisit behavior showing that persisted moderation/publication data remains visible after a fresh case load.
5. Run the reviewer verification command and adjust copy/assertions until the UI and routed specs agree on the authoritative reviewer write truthfulness contract introduced in T01.

## Must-Haves

- [ ] Case detail visibly indicates live Supabase write success or explicit live-write failure state for moderation/publication actions.
- [ ] UI messaging does not imply demo/local success and does not expose confidential-contact content.
- [ ] Routed reviewer workflow tests cover successful save truth indicators, blocked-live-write messaging, and reload-visible persisted reviewer state.

## Verification

- `pnpm --dir front-end run test:reviewer-moderation`
- Confirm `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` asserts reviewer-visible source/failure indicators and persisted-after-reload behavior on `/dashboard/cases/:caseToken`.

## Observability Impact

- Signals added/changed: case-detail observability card and save feedback surfaces reflect structured reviewer write telemetry.
- How a future agent inspects this: routed reviewer test assertions plus the rendered observability state in the case-detail template.
- Failure state exposed: blocked reviewer write/readback phase and no-fallback live-write error are visible in the reviewer UI.

## Inputs

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — authoritative reviewer write telemetry contract from T01.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — service-level proof of what the case-detail UI should surface after save and reload.

## Expected Output

- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` and `case-detail.component.html` — case-detail page wired to truthful live-write observability and reload-stable state rendering.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — routed reviewer specs that fail on regressions back to generic, optimistic-only, or misleading save messaging.
