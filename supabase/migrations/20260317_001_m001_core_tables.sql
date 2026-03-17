-- M001 core intake, moderation, and public record tables
-- Created from current application expectations in front-end/src/app

create extension if not exists pgcrypto;

create table if not exists public.intake_reports (
  id text primary key default ('report-' || gen_random_uuid()::text),
  incident_date text not null,
  incident_location text not null,
  incident_type text not null,
  urgency_level text not null,
  people_involved text not null,
  contact_preference text not null,
  narrative text not null,
  case_token text not null unique,
  submitted_at timestamptz not null default now(),
  status text not null default 'new',
  locale text not null default 'es'
);

create index if not exists intake_reports_submitted_at_idx
  on public.intake_reports (submitted_at desc);

create index if not exists intake_reports_case_token_idx
  on public.intake_reports (case_token);

create table if not exists public.intake_report_confidential_contacts (
  id text primary key default ('contact-' || gen_random_uuid()::text),
  intake_report_id text not null references public.intake_reports(id) on delete cascade,
  case_token text not null,
  submitted_at timestamptz not null default now(),
  name text,
  phone text,
  email text,
  safe_contact_window text,
  preferred_channel text,
  notes text,
  unique (intake_report_id)
);

create index if not exists intake_report_confidential_contacts_case_token_idx
  on public.intake_report_confidential_contacts (case_token);

create table if not exists public.intake_report_evidence (
  id text primary key default ('evidence-' || gen_random_uuid()::text),
  intake_report_id text not null references public.intake_reports(id) on delete cascade,
  case_token text not null,
  submitted_at timestamptz not null default now(),
  client_id text not null,
  ordinal integer not null default 0,
  kind text not null,
  name text not null,
  description text,
  source_url text,
  file_name text,
  mime_type text,
  size_bytes bigint,
  unique (intake_report_id, client_id)
);

create index if not exists intake_report_evidence_case_token_idx
  on public.intake_report_evidence (case_token);

create index if not exists intake_report_evidence_report_ordinal_idx
  on public.intake_report_evidence (intake_report_id, ordinal);

create table if not exists public.reviewer_moderation_records (
  id text primary key default ('moderation-' || gen_random_uuid()::text),
  report_id text not null references public.intake_reports(id) on delete cascade,
  case_token text not null,
  status text not null,
  reviewer_notes text,
  corroboration_summary text,
  last_action_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  publication_candidate_id text,
  unique (report_id),
  unique (case_token)
);

create index if not exists reviewer_moderation_records_status_idx
  on public.reviewer_moderation_records (status);

create table if not exists public.publication_candidates (
  id text primary key default ('publication-' || gen_random_uuid()::text),
  report_id text not null references public.intake_reports(id) on delete cascade,
  case_token text not null,
  actor_display_name text not null,
  actor_role text,
  incident_summary text not null,
  city_region text,
  tags text[] not null default '{}',
  source_report_ids text[] not null default '{}',
  source_case_tokens text[] not null default '{}',
  review_status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (report_id),
  unique (case_token)
);

create index if not exists publication_candidates_review_status_idx
  on public.publication_candidates (review_status);

create index if not exists publication_candidates_actor_display_name_idx
  on public.publication_candidates (actor_display_name);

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
