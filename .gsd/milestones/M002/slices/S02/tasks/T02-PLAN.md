---
estimated_steps: 5
estimated_files: 5
---

# T02: Surface reviewer live-read truth on dashboard queue and case detail

**Slice:** S02 — Reviewer live-read surface
**Milestone:** M002

## Description

Expose the service’s reviewer live-read truth contract on the actual reviewer pages. This task keeps the components thin but makes `/dashboard` and `/dashboard/cases/:caseToken` clearly show whether data came from live Supabase or is blocked, while preserving the project’s redaction boundary for confidential contact data. Relevant skills for executors: `agent-browser` for optional local UI verification if a visual check is needed after routed specs pass.

## Steps

1. Update `front-end/src/app/features/dashboard/pages/home/home.component.ts` and `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` so they consume the richer reviewer telemetry from T01 without re-deriving live-read state inside the components.
2. Revise `front-end/src/app/features/dashboard/pages/home/home.component.html` to present reviewer queue source, fallback-disabled state, blocking phase, and actionable failure copy, while keeping reviewer-facing diagnostics structural and not exposing confidential contact content.
3. Revise `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` so the case-detail view surfaces the same truthful live-read/source state and blocked dependency information alongside the existing moderation data.
4. Refresh `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` so routed reviewer tests assert the visible live-source indicator on success and the explicit blocked-live-read state on failure for both `/dashboard` and `/dashboard/cases/:caseToken`.
5. Run the reviewer verification command and adjust copy/assertions until the UI and routed specs agree on the authoritative reviewer truthfulness contract introduced in T01.

## Must-Haves

- [ ] Reviewer queue and case-detail pages visibly indicate live Supabase source or explicit live-read failure state.
- [ ] UI messaging does not imply demo/local success and does not expose confidential-contact content.
- [ ] Routed reviewer workflow tests cover both successful truth indicators and blocked-live-read messaging.

## Verification

- `pnpm --dir front-end run test:reviewer-moderation`
- Confirm `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` asserts reviewer-visible source/failure indicators on both reviewer routes.

## Observability Impact

- Signals added/changed: reviewer observability cards/copy on queue and detail pages reflect structured service telemetry.
- How a future agent inspects this: `/dashboard` and `/dashboard/cases/:caseToken` routed tests plus the rendered observability state in the Angular templates.
- Failure state exposed: blocked reviewer dependency phase and no-fallback live-read error are visible in the reviewer UI.

## Inputs

- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts` — authoritative reviewer telemetry contract from T01.
- `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts` — service-level proof of what the UI should surface.

## Expected Output

- `front-end/src/app/features/dashboard/pages/home/home.component.ts` and `home.component.html` — queue page wired to truthful live-read observability.
- `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.ts` and `case-detail.component.html` — case-detail page wired to truthful live-read observability.
- `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` — routed reviewer specs that fail on regressions back to generic or misleading status messaging.
