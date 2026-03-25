# M003/S01 — Research

**Date:** 2026-03-24

## Summary

This slice is **targeted research** with one important constraint: the worktree currently contains milestone metadata but **not the application source tree contents** needed for direct code inspection. The `front-end/` directory exists in this worktree but is empty, so planner/executor work will need either a hydrated worktree or a follow-up context that includes the actual Angular files referenced in the milestone context. Because of that, this research focuses on the implementation shape already established by milestone context, decisions, and post-M002 summary artifacts rather than file-by-file source confirmation.

S01 is the foundation slice for all of M003. It owns the shared visual language and shell-level normalization that downstream route slices inherit. The roadmap and context make the main objective explicit: establish a **reusable sober, modern, institutional design system** across the Angular/Tailwind/DaisyUI app without drifting into neon/glass/futuristic styling. This slice should not try to finish every route; it should create the tokens, base component treatments, and shell conventions that make S02-S04 mostly a route adoption exercise rather than independent redesigns.

The slice most directly serves **R044** and **R045**, and it is a prerequisite/supporting slice for **R046**, **R047**, **R048**, and later **R049**. Based on D019 and D020, planner/executor work should be governed by the `ui-ux-pro-max` skill and should explicitly reject high-tech visual drift. Based on post-M002 product notes, the current product already moved toward a unified dark system and editorial IA, so S01 should normalize and formalize that direction rather than inventing an entirely new aesthetic.

## Recommendation

Treat S01 as a **system-building slice**, not a page-painting slice.

Build order should be:
1. establish the shared design tokens and CSS primitives first;
2. establish shell/navigation/page-container/panel/button/form conventions second;
3. wire those shared patterns into the top-level app shell and route-hosting seams;
4. only then let S02-S04 restyle individual routes using those new foundations.

The safest implementation approach is to consolidate the existing mixed styling stack into a predictable layering model:
- **global tokens/primitives** in `front-end/src/styles.css`
- **shared shell/layout components or shared utility classes** in app-level/shared folders
- **route templates** consuming those patterns with minimal local reinvention

Because the milestone explicitly rejects page-by-page repainting, S01 should define the canonical treatment for:
- typography hierarchy
- spacing rhythm
- surface/background hierarchy
- border, radius, and elevation language
- button/input/select/textarea treatments
- navigation/shell containers
- focus/hover/active/disabled states
- status/notice/panel variants appropriate for a trust-sensitive civic product

## Requirements Targeting

### Primary slice ownership
- **R044** — create a coherent whole-product visual system
- **R045** — establish reusable UI patterns instead of page-by-page repainting

### Downstream support this slice must unblock
- **R046** — public-facing redesign must inherit the shared tone and patterns
- **R047** — intake readability/completion improvements depend on shared form/section treatments
- **R048** — auth/reviewer surfaces need shell-safe institutional patterns from this slice
- **R049** — static verification later depends on S01 producing clearly shared, inspectable assets

## Skill Guidance

### Installed skills directly relevant
- **`ui-ux-pro-max`** — default design skill per D019; should guide the overall system planning, style vocabulary, and component hierarchy.
- **`frontend-design`** — useful if executor tasks need concrete component/page implementation help once the shared system is defined.
- **`react-best-practices`** — not directly relevant here because the app is Angular, so planner should ignore it for this slice.
- **`accessibility`** / **`web-design-guidelines`** — useful as secondary review inputs for interaction states and clarity, but not the primary design-direction skill.

### Skill rules that materially affect implementation
- From project decision **D019**: use `ui-ux-pro-max` as the default design skill for UI/UX work.
- From project decision **D020**: the design tone must stay sober, modern, simple, and institutional — **not futuristic**.
- From milestone context: preserve the Angular standalone app shape and current Tailwind 4 + DaisyUI environment unless an execution decision deliberately consolidates patterns.

### Additional skill discovery
No additional technology-specific skill search is necessary here. Core technologies are already covered by installed skills, and the work is primarily system design within an existing Angular/Tailwind/DaisyUI stack.

## Implementation Landscape

### Known key files and seams from project context
These file references come from the milestone context and post-M002 summary and should be treated as the starting map once the source tree is hydrated in executor contexts:

- `front-end/src/styles.css`
  - Expected global normalization point for tokens, typography, spacing, motion defaults, and dark-theme recalibration.
  - Highest-likelihood first file for S01.
- `front-end/src/app/app.routes.ts`
  - Defines the major route surfaces that S01 must support: `/`, `/eventos`, `/intake`, `/auth/sign-in`, `/dashboard`.
  - Useful for understanding shell boundaries and which routes are public vs work-oriented.
- `front-end/src/app/features/landing/features/landing-page/*`
  - Existing editorial public front page after post-M002 IA shift.
  - Important reference surface for public-facing shell and hero/editorial hierarchy.
- `front-end/src/app/intake/features/intake-page/*`
  - Important reference for long-form page spacing, section hierarchy, optional/collapsible blocks, and shared form treatment.
- `front-end/src/app/core/auth/features/auth-sign-in/*`
  - Key auth-safe surface for institutional form/panel design.
- `front-end/src/app/features/dashboard/pages/home/*`
  - Key reviewer workspace reference for shell, panel, queue, and action patterns.
- `front-end/src/app/features/dashboard/layout/*`
  - Likely natural seam for shared authenticated/workspace shell conventions.
- `front-end/src/app/features/public-records/pages/*`
  - Important downstream consumers of the public-side design system.
- `front-end/src/app/core/services/supabase.service.ts` and auth/reviewer data-access services
  - Not style targets, but S01 must avoid disturbing truthfulness and role-boundary behavior already established in M002.

### Natural seams for task decomposition
The planner should split S01 along shared-system boundaries rather than route boundaries.

1. **Token and primitive layer**
   - global colors
   - typography scale
   - spacing scale
   - radii, borders, shadows
   - motion/focus defaults
   - dark-theme recalibration away from cyan/futuristic cues

2. **Shared surface/component layer**
   - buttons/links
   - cards/panels
   - form fields/labels/help/error states
   - notices/status chips/badges
   - section headers and page wrappers

3. **Shell/layout layer**
   - app/page containers
   - header/nav treatments
   - public shell vs reviewer shell conventions
   - shared page max-width and vertical rhythm

4. **Adoption proof layer (lightweight in S01 only)**
   - wire at least the top-level shell and one or two representative host surfaces enough to prove the shared system is real and reusable
   - leave full route-specific redesign work for S02-S04

### What to build or prove first
1. **Tone correction first**: retire the dark/cyan futuristic drift risk immediately in the global token layer.
2. **Reusable form/panel/button language second**: this is the main dependency for intake, auth, and dashboard slices.
3. **Shell conventions third**: define public vs authenticated shell patterns without fragmenting the system.
4. **Representative wiring proof last**: demonstrate the shared system is actually consumed, not just declared.

## Constraints

- **Source tree hydration gap:** this worktree currently lacks inspectable app source files under `front-end/`. Planner should assume a follow-up execution context must verify exact file locations before editing.
- **Preserve current stack:** milestone context explicitly says to stay within Angular standalone + Tailwind 4 + DaisyUI unless there is a deliberate execution decision to consolidate patterns.
- **No futuristic drift:** avoid neon cyan emphasis, glassmorphism-heavy surfaces, sci-fi glow, or overly animated interactions.
- **Spanish-first product copy remains intact:** S01 is about structure and styling, not language rewrites.
- **Do not weaken M002 truthfulness seams:** visual cleanup must not erase or obscure honest failure states and role boundaries.

## Common Pitfalls

- **Turning S01 into route-by-route redesign work.** That duplicates S02-S04 and weakens reuse.
- **Keeping too much cyan/high-tech visual language in the token layer.** Downstream slices will inherit the wrong tone.
- **Over-relying on DaisyUI defaults.** If existing DaisyUI component defaults still read as generic or futuristic, S01 should wrap/override them into a project-specific language.
- **Creating public and reviewer shells that feel unrelated.** They should differ by context, not by design system.
- **Shipping tokens without adoption.** The slice must prove the shared system is wired into shell-level surfaces, not just added as unused CSS variables.

## Open Questions / Unknowns

Because the code is not present in this worktree, these should be resolved early in execution:

- Where the current shared shell actually lives: top-level app component, route layout components, or route-local wrappers.
- How much existing styling is in global CSS vs Tailwind utility classes vs DaisyUI class composition vs route-local CSS.
- Whether the current dashboard layout and landing page already share any reusable wrappers/classes worth formalizing instead of replacing.
- Whether design tokens are currently expressed as CSS custom properties, Tailwind theme values, or ad hoc utilities.

## Verification Approach

S01 should close on **static/shared-system proof**, not on full browser walkthroughs.

Recommended verification layers:

1. **Static code inspection proof**
   - confirm `styles.css` or equivalent shared style surface contains substantive new tokens and primitives
   - confirm shared shell/component files exist and are consumed by route-level surfaces
   - confirm multiple route families depend on the same classes/components rather than local-only repainting

2. **Build proof**
   - `pnpm --dir front-end run build`
   - This is the minimum contract check that the shared styling refactor compiles cleanly.

3. **Targeted test proof if present in repo**
   - any existing route/template specs that would catch broken shell wiring should be rerun
   - do not invent brittle visual tests unless the codebase already supports them

4. **Planner handoff expectation for later slices**
   - S02-S04 should each include static evidence that they are consuming S01’s shared patterns
   - S05 can then verify consistency across route families

## Planner Notes

This slice is the milestone’s keystone. If decomposition is needed, favor tasks that create a reusable foundation:
- Task 1: normalize global tokens and dark-theme tone
- Task 2: define shared shell/component treatments
- Task 3: wire the application shell and representative surfaces to those patterns
- Task 4: static verification + build proof + summary of what downstream slices should now consume

Do **not** assign route-complete redesign work for landing, intake, auth, or dashboard to S01 unless it is necessary to prove the shared system is real. Those belong to S02-S04.

## Sources

- Preloaded milestone roadmap for M003 S01
- Preloaded milestone context for M003
- `.gsd/DECISIONS.md` (D019, D020, D021)
- `.gsd/REQUIREMENTS.md` (R044-R049 context, active/owned relationships)
- `.gsd/KNOWLEDGE.md` (especially P008 and post-M002 lessons)
- `.gsd/milestones/M002/M002-SUMMARY.md` for the current post-M002 product shape and route map
