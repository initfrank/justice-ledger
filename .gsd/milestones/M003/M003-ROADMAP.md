# M003: UI/UX redesign and design-system normalization

**Vision:** Redesign the existing Witness Ledger application so it feels simpler, more modern, more sober, and more structurally coherent across the whole app, without drifting into a futuristic look.

## Success Criteria

- Public, intake, auth, and reviewer routes all visibly share one coherent non-futuristic design language.
- The app uses reusable styling and component patterns instead of route-by-route repainting.
- Landing, archive/detail, intake, sign-in, and dashboard surfaces present clearer hierarchy, calmer spacing, stronger typography, and more consistent interaction states.
- The redesign remains grounded in the current product structure and does not blur trust-sensitive boundaries.

## Key Risks / Unknowns

- The current dark/cyan styling can easily skew futuristic — if not corrected early, downstream slices inherit the wrong tone.
- The current styling stack is mixed across global CSS, Tailwind utilities, DaisyUI, and route-level CSS — without early normalization, consistency will break down.
- Different surfaces have different jobs — a shared system must still let public, intake, and reviewer routes feel appropriate to their contexts.

## Proof Strategy

- Futuristic drift risk → retire in S01 by proving a shared visual system and base component language that sets the correct sober tone.
- Styling inconsistency risk → retire in S01 by proving reusable shared patterns are applied and become the foundation for later route slices.
- Cross-surface mismatch risk → retire across S02, S03, and S04 by proving each major route family adopts the same system without losing role clarity.

## Verification Classes

- Contract verification: route template/style inspection, shared-style artifact checks, and build proof
- Integration verification: consistent application of the shared design language across the major browser routes
- Operational verification: none
- UAT / human verification: visual judgment on whether the result feels simple, modern, sober, and non-futuristic

## Milestone Definition of Done

This milestone is complete only when all are true:

- all slice deliverables are complete
- the shared design system is actually wired into the route surfaces that depend on it
- the real entrypoints (`/`, `/eventos`, `/intake`, `/auth/sign-in`, `/dashboard`) exist and visibly reflect the redesign
- success criteria are re-checked against the implemented route surfaces, not just planned intent
- the major routes statically prove substantive redesign work rather than superficial color swaps

## Requirement Coverage

- Covers: R044, R045, R046, R047, R048, R049
- Partially covers: none
- Leaves for later: R050
- Orphan risks: none

## Slices

- [ ] **S01: Design system and shared application shell** `risk:high` `depends:[]`
  > After this: the app has a reusable sober modern visual foundation with shared tokens, component treatments, and shell-level patterns that establish the non-futuristic direction.

- [ ] **S02: Public editorial surfaces redesign** `risk:medium` `depends:[S01]`
  > After this: `/` and `/eventos` read as coherent public-facing editorial surfaces with clearer hierarchy, calmer density, and more trustworthy visual structure.

- [ ] **S03: Intake flow redesign** `risk:medium` `depends:[S01]`
  > After this: `/intake` feels easier to read and complete, with improved form hierarchy, optional-section treatment, and calmer feedback presentation.

- [ ] **S04: Auth and reviewer workspace redesign** `risk:medium` `depends:[S01]`
  > After this: `/auth/sign-in` and reviewer dashboard routes match the redesigned system and present clearer work-oriented hierarchy without breaking product seriousness.

- [ ] **S05: Static polish, accessibility, and consistency pass** `risk:low` `depends:[S02,S03,S04]`
  > After this: the primary routes are aligned, shared patterns are consistently applied, and the redesign closes with substantive static verification across the major surfaces.

## Boundary Map

### S01 → S02

Produces:
- Shared visual tokens in global and reusable styling surfaces for typography, spacing, color, borders, radii, and motion
- Shared shell/navigation/button/card/form treatment conventions that public routes can consume
- A project-level sober modern non-futuristic design direction grounded in the existing Angular/Tailwind/DaisyUI stack

Consumes:
- nothing (first slice)

### S01 → S03

Produces:
- Shared form field, section, panel, and button treatments reusable by the intake flow
- Global hierarchy and spacing rules for long-form structured pages
- Tone guardrails that preserve trust-sensitive product cues without futuristic styling

Consumes:
- nothing (first slice)

### S01 → S04

Produces:
- Shared auth/reviewer-safe shell conventions for work-oriented pages
- Reusable status, action, and panel treatments that fit a sober institutional UI language
- Common interaction-state rules that reviewer surfaces can adopt without route-specific reinvention

Consumes:
- nothing (first slice)

### S02 → S05

Produces:
- Redesigned public route templates and styles for landing, archive, and public detail surfaces
- Public-route proof of the shared design language in a content-led editorial context

Consumes from S01:
- Shared visual system, shell, and component treatments

### S03 → S05

Produces:
- Redesigned intake route template and styles with calmer hierarchy and clearer form experience
- Intake-route proof of the shared design language in the main reporter-facing flow

Consumes from S01:
- Shared visual system and reusable form patterns

### S04 → S05

Produces:
- Redesigned auth and reviewer route templates/styles aligned with the whole-app system
- Reviewer-route proof of the shared design language in a work-oriented context

Consumes from S01:
- Shared visual system and reviewer-safe component conventions
