# S01: Design system and shared application shell

**Goal:** Establish a reusable sober, modern, non-futuristic visual foundation and shell language for Witness Ledger so downstream route redesign slices inherit one coherent system instead of repainting pages independently.
**Demo:** Shared design tokens, base component treatments, and shell/layout conventions are defined in the frontend styling seams, wired into representative app shell surfaces, and statically provable as reusable assets that later slices can adopt across `/`, `/eventos`, `/intake`, `/auth/sign-in`, and `/dashboard`.

## Must-Haves

- Retire the dark/cyan futuristic drift by defining a sober institutional token and primitive layer in the shared frontend styling surfaces.
- Create reusable shared patterns for typography, spacing, surfaces, buttons, forms, notices, and page containers instead of route-local repainting.
- Wire shared shell conventions into the app-level layout seams so public, intake, auth, and reviewer slices inherit one system with context-appropriate variation.
- Leave inspectable artifacts and static proof that downstream slices can consume, supporting later route redesign work and milestone closeout proof.

## Proof Level

- This slice proves: contract
- Real runtime required: no
- Human/UAT required: yes

## Verification

- `test -f front-end/src/styles.css`
- `test -f front-end/src/app/app.routes.ts`
- `test -d .gsd/milestones/M003/slices/S01/tasks`
- `pnpm --dir front-end run build`
- `rg -n "design token|visual system|shell" .gsd/milestones/M003/slices/S01 .`

## Observability / Diagnostics

- Runtime signals: Shared shell and design-system adoption should remain statically inspectable through named tokens, shared classes/components, and route/template imports rather than hidden route-local overrides.
- Inspection surfaces: `front-end/src/styles.css`, shared shell/component files under `front-end/src/app/`, route templates consuming those assets, and `pnpm --dir front-end run build`.
- Failure visibility: Missing or unused shared assets, route-local style drift, and compile failures must be visible via file inspection and build output before downstream slices adopt the system.
- Redaction constraints: Preserve existing trust/failure boundaries; no styling work should expose hidden operational details or confidential user data.

## Integration Closure

- Upstream surfaces consumed: `front-end/src/styles.css`, `front-end/src/app/app.routes.ts`, app-shell/layout seams, and existing public/intake/auth/dashboard route templates and styles once the hydrated source tree is available in executor context.
- New wiring introduced in this slice: Shared design-token layer, reusable shell/component styling seams, and route-hosting composition points that downstream route slices inherit.
- What remains before the milestone is truly usable end-to-end: S02-S04 must restyle the major route families on top of these shared assets, and S05 must prove substantive route-level consistency across the redesigned surfaces.

## Tasks

- [ ] **T01: Define the shared token and primitive layer** `est:1h`
  - Why: R044 and R045 depend first on a real reusable visual foundation that removes futuristic drift before any route-level redesign work begins.
  - Files: `front-end/src/styles.css`, `front-end/src/app/app.routes.ts`, `.gsd/milestones/M003/slices/S01/S01-PLAN.md`
  - Do: Inspect the hydrated frontend styling seams, normalize the global token layer in `styles.css`, and define documented primitives for palette, typography, spacing, radii, borders, motion, and focus states with a sober institutional tone; keep the stack within Angular/Tailwind/DaisyUI, avoid neon/cyan/glass-heavy cues, and leave named shared assets that later tasks can consume.
  - Verify: `test -f front-end/src/styles.css && pnpm --dir front-end run build`
  - Done when: The global style surface contains substantive shared tokens/primitives that clearly set the non-futuristic direction and compile cleanly.
- [ ] **T02: Create shared shell and component treatment seams** `est:1.5h`
  - Why: Downstream public, intake, auth, and reviewer slices need reusable page-container, panel, button, form, and notice patterns rather than route-by-route styling reinvention.
  - Files: `front-end/src/styles.css`, `front-end/src/app/app.routes.ts`, `front-end/src/app/**`, `.gsd/milestones/M003/slices/S01/tasks/T02-PLAN.md`
  - Do: Add or normalize shared shell/component styling seams in the frontend app layer, covering page wrappers, navigation/header treatments, section headers, panels/cards, buttons, form fields, and state/notice variants; prefer shared app-level files or reusable classes/components over route-local duplication, and document any public-vs-workspace shell distinctions as variants within one system.
  - Verify: `pnpm --dir front-end run build && rg -n "shell|panel|button|form|notice" front-end/src/app front-end/src/styles.css`
  - Done when: The app contains inspectable shared shell/component assets that downstream slices can import or compose without inventing new visual rules.
- [ ] **T03: Wire representative app-shell adoption and capture static proof** `est:1h`
  - Why: S01 is only complete if the shared system is actually wired into route-hosting seams strongly enough to prove reuse and unblock S02-S04 and later R049 proof.
  - Files: `front-end/src/app/app.routes.ts`, `front-end/src/app/**`, `front-end/src/styles.css`, `.gsd/milestones/M003/slices/S01/S01-SUMMARY.md`
  - Do: Apply the new shared system to the top-level shell and representative host surfaces that span public and work-oriented contexts, confirm route families can inherit the same design language without flattening context differences, and write a concise slice summary or proof artifact explaining which shared assets downstream slices must consume.
  - Verify: `pnpm --dir front-end run build && rg -n "shared|shell|design-system|token" front-end/src .gsd/milestones/M003/slices/S01`
  - Done when: Shared assets are demonstrably wired into representative route-hosting seams, the build passes, and downstream slices have a concrete artifact that points to the reusable system they must inherit.

## Files Likely Touched

- `front-end/src/styles.css`
- `front-end/src/app/app.routes.ts`
- `front-end/src/app/`
- `.gsd/milestones/M003/slices/S01/S01-SUMMARY.md`
- `.gsd/milestones/M003/slices/S01/tasks/T01-PLAN.md`
- `.gsd/milestones/M003/slices/S01/tasks/T02-PLAN.md`
- `.gsd/milestones/M003/slices/S01/tasks/T03-PLAN.md`
