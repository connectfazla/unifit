-- Keep these four row types identical to the contributor JSON.
create table public.destinations (
  cc text primary key check (cc ~ '^[a-z]{2}$'),
  name text not null,
  flag text not null,
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  usd_rate numeric not null check (usd_rate > 0),
  usd_rate_date date not null,
  popularity_rank_bd integer not null check (popularity_rank_bd > 0),
  popularity_source text not null,
  typical_tuition_intl_usd jsonb not null check (
    jsonb_typeof(typical_tuition_intl_usd) = 'object'
    and typical_tuition_intl_usd ?& array['bachelor', 'master']
    and (typical_tuition_intl_usd - 'bachelor' - 'master') = '{}'::jsonb
  ),
  student_visa text not null,
  visa_url text not null,
  post_study_work text not null,
  post_study_work_url text not null,
  work_while_studying text not null,
  intakes text[] not null,
  proof_of_funds_note text,
  sources text[] not null,
  checked date not null
);

create table public.universities (
  id text primary key check (id ~ '^[a-z]{2}-[a-z0-9]+(-[a-z0-9]+)*$' and left(id, 2) = cc),
  cc text not null references public.destinations(cc),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  city text not null,
  region text,
  website text,
  control text check (control in ('public', 'private_nonprofit', 'private_forprofit')),
  degrees text[] not null check (
    cardinality(degrees) > 0 and degrees <@ array['bachelor','master','phd']
  ),
  tuition_intl_ug numeric check (tuition_intl_ug >= 0),
  tuition_intl_grad numeric check (tuition_intl_grad >= 0),
  app_fee_ug numeric check (app_fee_ug >= 0),
  app_fee_grad numeric check (app_fee_grad >= 0),
  acceptance_rate numeric check (acceptance_rate between 0 and 1),
  enrollment_total integer check (enrollment_total >= 0),
  intl_students integer check (intl_students >= 0 and intl_students <= enrollment_total),
  scholarships_url text,
  source text not null,
  checked date not null,
  unique (cc, slug)
);

-- In the JSON contract requirements.id *is* the university id.
create table public.requirements (
  id text not null references public.universities(id),
  name text not null,
  level text not null check (level in ('bachelor', 'master')),
  ielts numeric check (ielts between 0 and 9),
  toefl_ibt numeric check (toefl_ibt between 0 and 120),
  duolingo numeric check (duolingo between 10 and 160),
  pte numeric check (pte between 10 and 90),
  moi_accepted boolean,
  conditional_admission boolean,
  app_fee_intl numeric check (app_fee_intl >= 0),
  app_fee_waiver_note text,
  intakes text[],
  source_url text not null check (source_url ~ '^https://[^[:space:]]+$'),
  checked date not null,
  notes text,
  primary key (id, level)
);

create table public.scholarships (
  id text primary key check (id ~ '^sch-[a-z]{2}-[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  provider text not null check (provider in ('government','university','other')),
  university_id text references public.universities(id),
  countries text[] not null check (substring(id from 5 for 2) = any(countries) and array_position(countries, null) is null),
  levels text[] not null check (
    cardinality(levels) > 0 and levels <@ array['bachelor','master','phd']
  ),
  eligible_bangladesh boolean,
  coverage text not null check (coverage in ('full','partial','tuition_waiver','stipend','fee_waiver')),
  amount_text text,
  amount_usd_max numeric check (amount_usd_max >= 0),
  automatic boolean,
  deadline_text text,
  url text not null check (url ~ '^https?://[^[:space:]]+$'),
  checked date not null,
  notes text,
  check ((provider = 'university') = (university_id is not null))
);

create index universities_degrees on public.universities using gin (degrees);
create index universities_ug on public.universities (cc, tuition_intl_ug);
create index universities_grad on public.universities (cc, tuition_intl_grad);
create index requirements_ielts on public.requirements (level, ielts);
create index requirements_toefl on public.requirements (level, toefl_ibt);
create index requirements_duolingo on public.requirements (level, duolingo);
create index requirements_pte on public.requirements (level, pte);
create index requirements_moi on public.requirements (level, id) where moi_accepted;
create index requirements_free on public.requirements (level, id) where app_fee_intl = 0;
create index scholarships_school on public.scholarships (university_id);
create index scholarships_countries on public.scholarships using gin (countries);
create index scholarships_levels on public.scholarships using gin (levels);

-- One manifest per table. Holds only filenames, field order and ordered keys.
create table public.catalog_layout (
  table_name text primary key check (table_name in ('destinations','universities','requirements','scholarships')),
  files jsonb not null check (jsonb_typeof(files) = 'array')
);

alter table public.destinations enable row level security;
alter table public.universities enable row level security;
alter table public.requirements enable row level security;
alter table public.scholarships enable row level security;
alter table public.catalog_layout enable row level security;
