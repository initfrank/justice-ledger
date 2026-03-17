# S04: Public actor records and accusation rollups — UAT

**Milestone:** M001
**Written:** 2026-03-17

## UAT Type

- UAT mode: mixed
- Why this mode is sufficient: This slice must prove both bounded public-data behavior and real anonymous runtime behavior, so the right check is a mix of automated route/service proof plus a live public walkthrough in the running app.

## Preconditions

- Worktree is `C:\Users\fafv5\source\repos\justice-ledger\.gsd\worktrees\M001`.
- Front-end dependencies are installed.
- Run `cd front-end && pnpm start -- --host 127.0.0.1 --port 4200`.
- In the browser console on `/actores`, seed demo storage under `localStorage['justice-ledger.publication-candidates']` with:
  - two visible entries for **Agente José Núñez / Jose Nunez** in **San Pedro**
  - one visible entry for **Oficial Elena Ríos** in **Monterrey**
  - one withheld entry for **Persona Reservada** that includes a confidential phone value to test non-visibility
- Reload `/actores` after seeding.

## Smoke Test

Open `http://127.0.0.1:4200/actores` anonymously and confirm the page renders the Spanish heading **“Actores señalados en expedientes públicos acotados”** plus at least one visible actor card without any reviewer login screen.

## Test Cases

### 1. Anonymous visitor can browse the public actor list

1. Open a fresh browser session with no reviewer login and navigate to `http://127.0.0.1:4200/actores`.
2. Confirm the page heading reads **“Actores señalados en expedientes públicos acotados”**.
3. Confirm the list shows **Oficial Elena Ríos** and **Agente José Núñez**.
4. Confirm visible status labels include **“Publicado”** and **“Listo para publicación”**.
5. Confirm the observability area shows **“2 actores visibles”**, **“3 síntesis públicas en circulación”**, and **“Fuente: almacenamiento de demostración”**.
6. **Expected:** The public list is reachable without auth, uses Spanish-first copy, and shows bounded actor summaries with visible status chips and demo-storage telemetry.

### 2. Public actor detail shows a grouped accusation rollup

1. From `/actores`, open the José Núñez public record at `/actores/agente-jose-nunez-policia-municipal-san-pedro`.
2. Confirm the detail page shows **“Ficha pública acotada”** and the actor name **Agente José Núñez**.
3. Confirm the page shows **San Pedro** and two visible status chips: **“Publicado”** and **“Listo para publicación”**.
4. Confirm the rollup area **“Señalamientos públicos vinculados”** includes both accusation summaries:
   - **“Uso excesivo de fuerza durante una detención en vía pública.”**
   - **“Amenazas durante revisión en la colonia centro.”**
5. Confirm the public case tokens `JL-1111-AAAA-BBBB-0001` and `JL-1111-AAAA-BBBB-0002` appear on the page.
6. **Expected:** Repeated accusations against the same actor render under one bounded public record with multiple rollup entries and visible public-status labels.

### 3. Public surface excludes reviewer-only and confidential content

1. While on `/actores` and the José Núñez detail page, search the rendered page text for:
   - **Persona Reservada**
   - **+52 81 9999 0000**
   - **Acceso revisor**
   - **No publicar**
   - **Contacto seguro**
   - **Evidencia y referencias**
2. Confirm the list and detail pages instead show the bounded redaction-oriented explanation that the public record excludes contact data, witnesses, addresses, private evidence, and full narratives.
3. **Expected:** Withheld actor content, confidential phone data, and reviewer-only controls/labels are absent from the public DOM, while the public page explicitly communicates that it is bounded.

### 4. Public diagnostics stay clean during the walkthrough

1. Clear browser console logs and network logs.
2. Reload `/actores`.
3. Navigate again to the José Núñez detail page.
4. Inspect browser console logs for JavaScript errors.
5. Inspect network logs for failed requests.
6. **Expected:** No console errors and no failed network requests appear during the public list/detail walkthrough.

## Edge Cases

### No visible publication candidates

1. Replace `justice-ledger.publication-candidates` with an empty array or only withheld/removed rows.
2. Reload `http://127.0.0.1:4200/actores`.
3. **Expected:** The page stays publicly reachable, the observability panel reports zero visible actors/summaries, and the empty state **“No hay registros públicos disponibles todavía.”** appears instead of broken UI or leaked hidden rows.

## Failure Signals

- `/actores` redirects to `/auth/sign-in` or shows dashboard/reviewer UI.
- Public pages show raw intake text, confidential contact data, evidence references, addresses, phone numbers, or the withheld actor row.
- Same-actor records split incorrectly when accent/case differences are the only difference.
- Status chips disappear or collapse into a generic published/unpublished state.
- Observability panels disagree with the visible public cards/rollups.
- Browser console shows runtime errors or network logs show failed fetches during basic public navigation.

## Requirements Proved By This UAT

- R008 — proves public visitors can see bounded actor records with name, municipality/city context, and accusation summaries.
- R009 — proves public records visibly display explicit status labels.
- R010 — proves repeated accusations can roll up under one public actor record.
- R011 — proves banned sensitive details stay off the public-facing record.
- R014 — proves public-facing certainty/status labels remain distinct on the anonymous surface.
- R013 — proves the public actor experience remains Spanish-first.

## Not Proven By This UAT

- Full milestone assembly from anonymous intake through reviewer moderation to public publication in one uninterrupted live flow.
- Real Supabase-backed publication proof with configured production credentials instead of demo/local storage fallback.
- Advanced duplicate detection beyond the current normalized actor-name/role/city grouping behavior.

## Notes for Tester

Use the demo publication-candidate shape expected by the reviewer/public storage seam (`report_id`, `case_token`, `actor_display_name`, `review_status`, timestamps). If the plan-style `pnpm --dir front-end test -- --watch=false ...` command fails before Angular runs, use the repo-safe equivalent `cd front-end && pnpm run test:public-actor-records` instead. Ignore existing bundle-budget warnings during this slice unless the build starts failing entirely or the warnings grow materially worse.
