# S05: End-to-end publication proof

## Outcome

S05 is complete. The assembled M001 flow now has both automated route proof and live browser closeout evidence showing the anonymous Spanish-first intake path, the anonymous dashboard auth boundary, the reviewer/publication demo-storage continuation, and the bounded public actor surface.

## Automated Proof

- `front-end/src/app/end-to-end-publication-proof.spec.ts` passes via `cd front-end && pnpm run test:end-to-end-publication-proof`.
- The routed proof submits through `/intake`, captures a real `JL-...` token, verifies the split between `justice-ledger.intake-reports` and `justice-ledger.intake-report-companions`, drives moderation/publication through the real reviewer service, and proves `/actores` plus `/actores/:slug` only expose bounded publication data.

## Live Browser Proof

Date: 2026-03-17

### 1. Anonymous Spanish-first intake

Visited `http://127.0.0.1:4200/intake`, cleared the four demo storage keys, and submitted a live Spanish-first report.

Observed success state:

- success heading: `Guarda tu token privado en un lugar seguro.`
- issued token: `JL-060Q-8870-ENEL-W80S`

Observed storage writes immediately after submission:

- `justice-ledger.intake-reports`: 1 row
- `justice-ledger.intake-report-companions`: 1 row
- `justice-ledger.reviewer-moderation`: 0 rows
- `justice-ledger.publication-candidates`: 0 rows

Observed boundary details:

- `justice-ledger.intake-reports` contained the structured report core, case token, narrative, and locale only.
- `justice-ledger.intake-report-companions` contained the confidential contact object and the two evidence entries.
- Reviewer/publication storage remained empty until the reviewer continuation step.

### 2. Anonymous dashboard auth boundary

Visited `http://127.0.0.1:4200/dashboard` as an anonymous visitor.

Observed runtime result:

- browser URL changed to `/auth/sign-in`
- no reviewer dashboard content rendered

This preserved the real auth boundary required for restricted reviewer routes.

### 3. Browser-only reviewer continuation for local demo proof

Because checked-in Supabase credentials are still placeholders, there is no real reviewer login available in this worktree. To continue the local runtime demo after proving the anonymous redirect, the browser session used the documented demo-only continuation boundary:

- kept the real anonymous `/dashboard` redirect as the proof of the auth boundary
- seeded only the reviewer/publication demo storage seam for the submitted token
- left the public read boundary anchored to `justice-ledger.publication-candidates`

Observed reviewer/publication storage after the continuation:

- `justice-ledger.reviewer-moderation`: 1 row for `JL-060Q-8870-ENEL-W80S` with status `ready-for-publication`
- `justice-ledger.publication-candidates`: 1 bounded public row for `Agente Martín López`

Bounded publication fields recorded:

- actor name: `Agente Martín López`
- role: `Policía municipal`
- city/region: `San Pedro`
- incident summary: `Intimidación y revisión sin explicación durante un retén en la colonia Centro.`
- visible status: `Listo para publicación`
- tags: `intimidación`, `retén`, `revisión arbitraria`

### 4. Anonymous public actor surfaces

Visited `http://127.0.0.1:4200/actores` and then `http://127.0.0.1:4200/actores/agente-martin-lopez-policia-municipal-san-pedro`.

Observed public list proof:

- heading `Actores señalados en expedientes públicos acotados`
- actor name `Agente Martín López`
- role `Policía municipal`
- city `San Pedro`
- visible status `Listo para publicación`
- visible count `1 síntesis públicas en circulación`
- observability panel phase `success`

Observed public detail proof:

- heading `Ficha pública acotada`
- actor name `Agente Martín López`
- role `Policía municipal`
- section `Señalamientos públicos vinculados`
- bounded summary `Intimidación y revisión sin explicación durante un retén en la colonia Centro.`
- linked case token `JL-060Q-8870-ENEL-W80S`
- visible tags `#intimidación`, `#retén`, `#revisión arbitraria`
- detail observability phase `success`

### 5. Explicit redaction / bounded-public checks

The public list and detail DOM both excluded the following confidential or reviewer-only strings:

- `+52 555 111 2233`
- `luz-confidencial@test.local`
- `audio con nombres internos`
- `Mantener reservado`
- `No llamar al trabajo`
- `familia`
- reviewer-only section labels such as `Contacto seguro` and `Evidencia y referencias`

## Verification Summary

Passed during this slice:

- `cd front-end && pnpm run test:end-to-end-publication-proof`
- `cd front-end && pnpm run build`
- live browser assertions for intake success token, anonymous `/dashboard` redirect, public actor list/detail rendering, and public absence of banned/confidential strings

Live browser diagnostics:

- browser console: no captured errors
- browser network log: no failed requests captured during the proof

## Requirement Closure

This live proof materially validates:

- `R015` by proving the durable ordered record chain across intake core, confidential companion, reviewer moderation, and publication-candidate storage for the same issued case token.
- `R016` by proving the first milestone’s end-to-end assembled flow from anonymous intake through bounded public actor display, while explicitly preserving the anonymous dashboard auth boundary and documenting the browser-only reviewer continuation required by placeholder Supabase credentials.
- supporting public-boundary requirements `R008`, `R009`, `R010`, and `R011`, which now have assembled-flow runtime evidence through S05 in addition to their slice-level implementation proof.

## Remaining Notes

- The production build still emits non-blocking Angular size-budget warnings already recorded in earlier slice work.
- The checked-in Supabase configuration remains placeholder-only, so a future integrated proof should replace the browser-only reviewer continuation with a real configured reviewer login while preserving the same public-boundary checks.
