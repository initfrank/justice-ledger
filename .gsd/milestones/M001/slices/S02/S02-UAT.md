# S02: Sensitive submission data and evidence handling — UAT

**Milestone:** M001
**Written:** 2026-03-17

## UAT Type

- UAT mode: mixed
- Why this mode is sufficient: This slice changed both runtime intake behavior and the persisted sensitive-data boundary, so it requires a real browser submission plus manual inspection of the demo storage contract.

## Preconditions

- Run `pnpm --dir ./front-end start -- --host 127.0.0.1 --port 4200` from the milestone worktree.
- Open `http://127.0.0.1:4200/intake` in a browser with devtools available.
- The app may be using demo/local fallback storage; this is acceptable and expected in the current placeholder-credential environment.
- Clear `localStorage['justice-ledger.intake-reports']` and `localStorage['justice-ledger.intake-report-companions']` first if you want the cleanest inspection of the newest record.

## Smoke Test

Open `/intake`, confirm the page still loads publicly in Spanish, and verify the form now includes a reviewer-only confidential contact section and an evidence/materials section before any submission occurs.

## Test Cases

### 1. Submit `/intake` with confidential contact and evidence references

1. Open `http://127.0.0.1:4200/intake` without signing in.
2. Fill the required core fields with valid data:
   - Fecha del incidente: `2026-03-10`
   - Lugar o referencia: `La Habana`
   - Tipo de incidente: `Detención o amenaza policial`
   - Nivel de urgencia: `Necesito seguimiento esta semana`
   - Personas involucradas: `Dos agentes uniformados y una testigo.`
   - Preferencia para seguimiento: `Quiero compartir un canal seguro más adelante`
   - Relato de lo ocurrido: `Narrativa de prueba. La persona reportante comparte detalles para revisión privada.`
3. In **Contacto confidencial para seguimiento seguro**, fill:
   - Nombre o alias: `María Pérez`
   - Teléfono o mensajería segura: `+53 5555 1234`
   - Correo confidencial: `maria.test@example.com`
   - Horario o ventana segura: `18:00 a 20:00`
   - Canal preferido: `Mensaje de Signal o WhatsApp`
   - Indicaciones de seguridad para contactarte: `Escribir primero por Signal. No llamar al trabajo.`
4. In **Evidencia y referencias para el equipo revisor**, add one link:
   - Enlace: `https://example.com/video-prueba`
   - Nota breve: `Video del incidente`
   - Click **Agregar enlace**.
5. Add one note/reference:
   - Descripción: `La vecina guardó una copia del audio y puede compartirla después.`
   - Click **Guardar referencia**.
6. Submit the form with **Enviar reporte**.
7. **Expected:** The success state appears, `.token-card strong` shows a visible `JL-...` token, and the page includes `Guarda tu token privado en un lugar seguro.`

### 2. Verify sensitive/public separation in demo-mode persistence

1. After a successful submission, open browser devtools on the same page.
2. Inspect `localStorage['justice-ledger.intake-reports']`.
3. Inspect `localStorage['justice-ledger.intake-report-companions']`.
4. Compare the newest record in each collection.
5. **Expected:**
   - The newest report record contains only report-core fields such as incident details, narrative, token, locale, and status.
   - The newest report record does **not** contain `confidential_contact` or `evidence`.
   - The newest companion record contains the matching `case_token` / `report_id` plus both `confidential_contact` and `evidence`.

## Edge Cases

### Optional sensitive sections left blank

1. Reload `/intake` and submit a valid report using only the required core fields.
2. Leave all confidential contact fields blank.
3. Leave the evidence/materials section unused.
4. **Expected:** Submission still succeeds, a `JL-...` token still appears, and no validation error forces the reviewer-only sections to be filled.

### Invalid evidence link rejected before submission

1. Open `/intake` and enter a non-URL string such as `video sin protocolo` in the **Enlace** field.
2. Click **Agregar enlace**.
3. **Expected:** The page shows the evidence validation message telling the tester to use a valid URL with `http://` or `https://`, and the invalid draft is not added.

## Failure Signals

- `/intake` redirects to auth or otherwise stops being publicly accessible.
- Confidential contact or evidence sections are missing from the form, untranslated, or not clearly reviewer-only.
- Submitting with valid data does not reach the success state or fails to show a `JL-...` token.
- Browser console shows runtime errors during submission.
- The main report record in `justice-ledger.intake-reports` contains `confidential_contact` or `evidence`.
- The companion store is empty after a submission that included contact/evidence.

## Requirements Proved By This UAT

- R003 — Reporter can include evidence/material references on the anonymous intake path.
- R005 — Reporter can optionally provide confidential contact details.
- R012 — Confidential contact is persisted separately from the main report/public-record candidate path.
- R004 — The visible `JL-...` private token remains intact after the enriched submission flow.

## Not Proven By This UAT

- File-upload integrity, malware scanning, or durable remote binary storage.
- Reviewer-side access control and moderation handling of companion records.
- Public actor page redaction behavior; that belongs to later slices.

## Notes for Tester

The current environment may use demo/local fallback storage rather than real Supabase writes. That is acceptable for this UAT as long as the separation contract is preserved. Ignore the existing build budget warnings; they do not block runtime verification for this slice.