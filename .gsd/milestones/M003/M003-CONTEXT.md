# M003: UI/UX redesign and design-system normalization

**Gathered:** 2026-03-24
**Status:** Ready for planning

## Project Description

This milestone revamps the UI/UX design of the existing Witness Ledger application across the whole app. The goal is not to change what the product is, but to redesign how it looks, reads, and feels so the application becomes simpler, more modern, more sober, and more structurally coherent. The redesign should avoid a futuristic look. It should feel sharper and more institutional, but still readable and calm for a sensitive civic product.

## Why This Milestone

The application already has its main product loop: public landing and archive surfaces, anonymous intake, reviewer sign-in, and a guarded reviewer dashboard backed by the current Angular and Supabase app shape. What is missing is design coherence. Right now the app mixes multiple styling approaches and route-specific treatments. This milestone exists to make the product feel like one system instead of separate styling islands, while preserving the existing product boundaries and seriousness.

## User-Visible Outcome

### When this milestone is complete, the user can:

- move across landing, public archive/detail, intake, sign-in, and reviewer dashboard routes and feel a consistent sober modern design language
- complete or inspect the main routes in an interface with clearer hierarchy, calmer form treatment, and more disciplined spacing, typography, and component states

### Entry point / environment

- Entry point: `http://localhost:4200/`, `/eventos`, `/intake`, `/auth/sign-in`, `/dashboard`
- Environment: browser / local dev
- Live dependencies involved: Angular frontend, existing Supabase-backed flows already wired into the product

## Completion Class

- Contract complete means: the redesign is implemented as substantive route and shared-style changes across the major surfaces, with reusable patterns rather than isolated repainting
- Integration complete means: public, intake, auth, and reviewer routes all visibly reflect the same design system and interaction language
- Operational complete means: none beyond preserving existing route entry points and product boundaries during the redesign

## Final Integrated Acceptance

To call this milestone complete, we must prove:

- the major routes (`/`, `/eventos`, `/intake`, `/auth/sign-in`, `/dashboard`) all reflect the same sober modern non-futuristic design language
- the redesign uses reusable patterns and shared styling rules rather than only page-level overrides
- the main route templates and styles can be statically verified as substantive, wired, and aligned with the milestone requirements

## Risks and Unknowns

- The current dark/cyan language can drift into a high-tech or futuristic feel too easily — this would violate the explicit tone target
- The codebase currently mixes global CSS variables, Tailwind utilities, DaisyUI classes, and route-level CSS — without deliberate normalization, M003 could become another layer of inconsistency
- The public, intake, auth, and reviewer surfaces have different jobs — consistency is required, but flattening them into a generic single-template look would weaken the product
- The known `/auth/sign-in` runtime defect from M002 still exists in project context — M003 should improve auth UI without pretending the milestone itself proves live auth recovery

## Existing Codebase / Prior Art

- `front-end/src/styles.css` — current global dark theme variables and transition rules that push the app toward its present visual system
- `front-end/src/app/app.routes.ts` — route map for the main redesign surfaces
- `front-end/src/app/features/landing/features/landing-page/landing-page.component.html` — current editorial landing page structure
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — current reporter-facing intake form and optional sections
- `front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html` — current reviewer sign-in page
- `front-end/src/app/features/dashboard/pages/home/home.component.html` — current reviewer queue surface

> See `.gsd/DECISIONS.md` for all architectural and pattern decisions — it is an append-only register; read it during planning, append to it during execution.

## Relevant Requirements

- R044 — create a coherent whole-product visual system
- R045 — establish reusable UI patterns instead of page-by-page repainting
- R046 — redesign public-facing routes with a sober modern non-futuristic tone
- R047 — make intake easier to read and complete
- R048 — align auth and reviewer surfaces with the redesigned product language
- R049 — close the milestone with substantive static verification

## Scope

### In Scope

- whole-app UI/UX redesign for landing, public archive/detail, intake, auth, and reviewer dashboard surfaces
- shared styling normalization, component treatment cleanup, and design-system work
- layout, hierarchy, spacing, typography, form treatment, and interaction-state improvements where needed
- use of the `ui-ux-pro-max` skill as the default design skill for this work

### Out of Scope / Non-Goals

- backend or database redesign
- changing the product into a futuristic, neon, or glass-heavy aesthetic
- expanding the product into new capability areas unrelated to the current routes
- declaring the blocked live sign-in/runtime path fixed unless that is separately proven during execution

## Technical Constraints

- Preserve the current Angular standalone app shape and existing route boundaries
- Work within the current Tailwind CSS 4 + DaisyUI + route CSS environment unless a later execution decision deliberately consolidates patterns
- Keep Spanish-first public and reporter-facing language intact unless a specific task says otherwise
- Treat the existing public, intake, auth, and reviewer routes as the main redesign surfaces

## Integration Points

- Angular route templates and route-level styles — the redesign will be implemented directly in existing route components
- shared global styling in `front-end/src/styles.css` — likely normalization point for tokens, typography, spacing, and motion defaults
- Supabase-backed product flows — UI changes must preserve the established data/service seams and truthful live-path behavior

## Open Questions

- How much of the current global dark/cyan palette should survive once the sober institutional direction is applied? — current thinking: keep darkness and seriousness, reduce the high-tech feel
- How far should shared component normalization go in M003 versus later milestones? — current thinking: enough to create reusable patterns that downstream milestones inherit cleanly
