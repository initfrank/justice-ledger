-- Remove unused urgency field from intake flow and reviewer/public downstream reads.

alter table if exists public.intake_reports
  drop column if exists urgency_level;

create or replace view public.intake_report_companions as
select
  coalesce(c.id, 'companions-' || r.id) as id,
  r.id as report_id,
  r.case_token,
  r.submitted_at,
  jsonb_strip_nulls(
    jsonb_build_object(
      'name', c.name,
      'phone', c.phone,
      'email', c.email,
      'safeContactWindow', c.safe_contact_window,
      'preferredChannel', c.preferred_channel,
      'notes', c.notes
    )
  ) as confidential_contact,
  coalesce(
    (
      select jsonb_agg(
        jsonb_strip_nulls(
          jsonb_build_object(
            'clientId', e.client_id,
            'kind', e.kind,
            'name', e.name,
            'description', e.description,
            'sourceUrl', e.source_url,
            'fileName', e.file_name,
            'mimeType', e.mime_type,
            'sizeBytes', e.size_bytes
          ) order by e.ordinal asc
        )
      )
      from public.intake_report_evidence e
      where e.intake_report_id = r.id
    ),
    '[]'::jsonb
  ) as evidence
from public.intake_reports r
left join public.intake_report_confidential_contacts c
  on c.intake_report_id = r.id;
