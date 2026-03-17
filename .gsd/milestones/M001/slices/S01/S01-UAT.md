# S01: Anonymous intake foundation — UAT

**Milestone:** M001
**Written:** 2026-03-17

## UAT Type

- UAT mode: mixed
- Why this mode is sufficient: S01 owns both executable behavior and reporter-facing trust signals, so it needs automated route/contract proof plus a live human-visible check that the public intake feels Spanish-first, anonymous, and serious while restricted routes still stay protected.

## Preconditions

- Work from `C:\Users\fafv5\source\repos\justice-ledger\.gsd\worktrees\M001`.
- Dependencies for `front-end/` are already installed.
- Start the app with `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200`.
- Use a fresh anonymous browser session with no existing login.
- If Supabase credentials are still placeholders, accept local demo persistence; the success token should still render.

## Smoke Test

Open `http://127.0.0.1:4200/intake` without logging in. Confirm the page loads directly into the Spanish-first intake experience and shows language about anonymous reporting and private token follow-up.

## Test Cases

### 1. Anonymous reporter can submit a structured intake and receive a private token

1. Open `http://127.0.0.1:4200/intake` in a fresh browser session.
2. Confirm the page headline reads `Comparte tu reporte de forma segura y en tus propios términos.`
3. Fill the form with realistic values:
   - Fecha del incidente: `2026-03-16`
   - Lugar o referencia: `Centro Habana, cerca del mercado`
   - Tipo de incidente: `Acoso o intimidación`
   - Nivel de urgencia: `Necesito apoyo hoy`
   - Personas involucradas: `Dos agentes y una vecina testigo`
   - Preferencia para seguimiento: `Quiero instrucciones para dar seguimiento con mi token`
   - Relato de lo ocurrido: `Varias patrullas rodearon la calle, me intimidaron al salir y necesito registrar los hechos con contexto suficiente.`
4. Click `Enviar reporte`.
5. **Expected:** A success panel appears with `Reporte recibido`, `Guarda tu token privado en un lugar seguro.`, and a visible `JL-...` token under `Token privado`.

### 2. Public entry remains anonymous and serious in tone

1. Open `http://127.0.0.1:4200/intake` without logging in.
2. Read the explanatory cards on the left side of the page.
3. Verify the page communicates all three of these points in Spanish:
   - no public account is required
   - structured information plus a narrative are requested
   - the private token supports later continuity
4. **Expected:** The page visibly presents `Privacidad primero`, `Información útil`, and `Continuidad segura` with calm, non-sensational wording.

### 3. Restricted dashboard routes stay protected from anonymous visitors

1. In the same anonymous browser session, navigate directly to `http://127.0.0.1:4200/dashboard`.
2. Wait for navigation to settle.
3. **Expected:** The app redirects to `http://127.0.0.1:4200/auth/sign-in` and the sign-in page appears instead of dashboard content.

## Edge Cases

### Placeholder Supabase environment still allows demo proof

1. Run the app in the current worktree without adding real Supabase credentials.
2. Submit the intake form as in Test Case 1.
3. **Expected:** The app still reaches the success state and shows a private token instead of crashing or blocking the anonymous flow.

### Missing required fields produce a non-success state

1. Open `http://127.0.0.1:4200/intake`.
2. Leave one or more required fields blank and click `Enviar reporte`.
3. **Expected:** The app should not show the success token state; validation guidance or blocked submission should keep the reporter in the form flow.

## Failure Signals

- `/intake` redirects to auth or another route instead of loading publicly.
- The page loads in English-first copy instead of Spanish-first reporter language.
- The form submits but no `JL-...` token is shown in the success state.
- The app crashes on load because Supabase credentials are placeholders.
- Visiting `/dashboard` anonymously shows dashboard content instead of redirecting to `/auth/sign-in`.
- Success messaging no longer instructs the reporter to save the token privately.

## Requirements Proved By This UAT

- R001 — Confirms a person can access and use the reporting flow without creating a normal public account.
- R002 — Confirms the live reporter flow collects structured fields plus a narrative.
- R004 — Confirms the live success state returns a private follow-up token.
- R013 — Confirms the primary reporter-facing flow is Spanish-first.

## Not Proven By This UAT

- Evidence upload or confidential contact compartmentalization; those belong to S02.
- Reviewer moderation, state management, or publication approval; those belong to S03.
- Public actor record display and banned-detail redaction; those belong to S04.
- End-to-end milestone proof from intake through publication; that belongs to S05.

## Notes for Tester

- Auth pages are still English-first in this slice; that is not an S01 failure as long as the intake route remains Spanish-first.
- In the current worktree, successful submission may be using local demo persistence because the checked-in Supabase environment is placeholder-only. Treat that as acceptable for S01 if the token contract and anonymous route behavior still work.
- Ignore existing Angular bundle-budget warnings during build unless they become build-breaking or visually regress the intake page.
