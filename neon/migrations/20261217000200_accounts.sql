-- Astro authenticates the request and sets this locally in the write transaction.
-- Never use a session-level setting through a connection pool.
create function public.app_user_id() returns text
language sql stable set search_path = '' as $$
  select nullif(current_setting('app.user_id', true), '')
$$;

create table public.profiles (
  id text primary key check (id <> ''),
  display_name text,
  role text not null default 'student' check (role in ('student','editor','admin')),
  target_level text check (target_level in ('bachelor','master','phd')),
  english_test text check (english_test in ('ielts','toefl_ibt','duolingo','pte')),
  score numeric check (score between 0 and case english_test
    when 'ielts' then 9 when 'toefl_ibt' then 120 when 'pte' then 90 else 160 end),
  budget_usd numeric check (budget_usd >= 0),
  home_country text not null default 'BD' check (home_country ~ '^[A-Z]{2}$')
);

create table public.saved_universities (
  user_id text not null default public.app_user_id() references public.profiles(id) on delete cascade,
  university_id text not null references public.universities(id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  primary key (user_id, university_id)
);
create index saved_universities_school on public.saved_universities (university_id);

create table public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.app_user_id() references public.profiles(id) on delete cascade,
  query text not null,
  label text not null,
  created_at timestamptz not null default now()
);
create index saved_searches_user on public.saved_searches (user_id, created_at desc);

create table public.correction_reports (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.app_user_id() references public.profiles(id) on delete cascade,
  target_type text not null check (btrim(target_type) <> ''),
  target_id text not null check (btrim(target_id) <> '' and
    (target_type <> 'account_deletion' or target_id = user_id)),
  message text not null check (btrim(message) <> ''),
  source_url text check (source_url ~ '^https?://[^[:space:]]+$'),
  status text not null default 'open' check (status in ('open','accepted','rejected')),
  reviewer_id text references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_user on public.correction_reports (user_id, created_at desc);
create index reports_queue on public.correction_reports (status, created_at desc);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id text,
  table_name text not null,
  row_id text not null,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);
create index audit_recent on public.audit_log (created_at desc, id desc);

create table public.publish_requests (
  id uuid primary key default gen_random_uuid(),
  requested_by text default public.app_user_id() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'triggered', 'failed'))
);

alter table public.profiles enable row level security;
alter table public.saved_universities enable row level security;
alter table public.saved_searches enable row level security;
alter table public.correction_reports enable row level security;
alter table public.audit_log enable row level security;
alter table public.publish_requests enable row level security;

-- Managed Better Auth owns neon_auth. Use text application IDs even when
-- the managed user table stores UUIDs. Never inherit an Auth plugin role.
create function public.ensure_profile(subject text) returns void
language sql set search_path = '' as $$
  insert into public.profiles (id, display_name)
  select id::text, name from neon_auth."user" where id::text = subject
  on conflict (id) do nothing
$$;
revoke execute on function public.ensure_profile(text) from public;

create function public.sync_auth_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from public.profiles where id = old.id::text;
  else
    insert into public.profiles (id, display_name) values (new.id::text, new.name)
    on conflict (id) do nothing;
  end if;
  return null;
end;
$$;
revoke execute on function public.sync_auth_profile() from public;

-- On branches without TRIGGER permission the server calls ensure_profile
-- after verifying the session. Existing users are backfilled in either case.
do $$
begin
  if has_table_privilege('neon_auth."user"', 'TRIGGER') then
    create trigger unifit_sync_profile after insert or delete on neon_auth."user"
      for each row execute function public.sync_auth_profile();
  else
    raise notice 'Call public.ensure_profile on first sign-in and delete profiles on account removal';
  end if;
end;
$$;
insert into public.profiles (id, display_name)
select id::text, name from neon_auth."user" on conflict (id) do nothing;

-- STABLE reads the caller's role as of the start of the statement. The profile
-- update policy can compare the new role with the old one without recursive RLS.
create function public.profile_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = public.app_user_id()
$$;
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.profile_role() = 'admin', false)
$$;
create function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.profile_role() in ('editor','admin'), false)
$$;
revoke execute on function public.profile_role(), public.is_editor(), public.is_admin() from public;

-- An admin may promote another account without editing that person's details.
create function public.guard_profile_details() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.id <> public.app_user_id()
     and (to_jsonb(new) - 'role') is distinct from (to_jsonb(old) - 'role') then
    raise insufficient_privilege using message = 'Only the owner can edit profile details';
  end if;
  return new;
end;
$$;
revoke execute on function public.guard_profile_details() from public;
create trigger guard_profile_details before update on public.profiles
  for each row execute function public.guard_profile_details();

create function public.stamp_report() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
  else
    new.created_at := old.created_at;
    if new.status is distinct from old.status then
      new.reviewer_id := case when new.status <> 'open' then coalesce(public.app_user_id(), new.reviewer_id) end;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.stamp_report() from public;
create trigger stamp_report before insert or update on public.correction_reports
  for each row execute function public.stamp_report();

-- Retain historical actor IDs after account deletion. Imports have no actor.
create function public.audit_catalog() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  record_key text;
  item jsonb;
begin
  if tg_op = 'UPDATE' and new is not distinct from old then
    return null;
  end if;
  item := coalesce(to_jsonb(new), to_jsonb(old));
  record_key := case tg_table_name
    when 'destinations' then item ->> 'cc'
    when 'requirements' then (item ->> 'id') || ':' || (item ->> 'level')
    else item ->> 'id' end;
  insert into public.audit_log (actor_id, table_name, row_id, action, before_data, after_data)
  values (public.app_user_id(), tg_table_name, record_key, tg_op, to_jsonb(old), to_jsonb(new));
  return null;
end;
$$;
revoke execute on function public.audit_catalog() from public;

-- No browser grants. Policies also protect restricted server roles. The owner
-- bypasses RLS, so Astro must still check sessions, ownership and roles.
revoke all on public.destinations, public.universities, public.requirements, public.scholarships,
  public.catalog_layout, public.profiles, public.saved_universities, public.saved_searches,
  public.correction_reports, public.audit_log, public.publish_requests from public;

do $$
declare
  relation text;
begin
  foreach relation in array array['destinations','universities','requirements','scholarships'] loop
    execute format('create policy catalog_read on public.%I for select using (true)', relation);
    execute format('create policy catalog_edit on public.%I for all
      using ((select public.is_editor())) with check ((select public.is_editor()))', relation);
    execute format('create trigger audit_change after insert or update or delete on public.%I
      for each row execute function public.audit_catalog()', relation);
  end loop;
end;
$$;

create policy profile_read on public.profiles for select
  using (id = (select public.app_user_id()) or (select public.is_admin()));
create policy profile_update on public.profiles for update
  using (id = (select public.app_user_id()) or (select public.is_admin()))
  with check ((id = (select public.app_user_id()) and role = (select public.profile_role())) or (select public.is_admin()));

create policy own_schools on public.saved_universities for all
  using (user_id = (select public.app_user_id())) with check (user_id = (select public.app_user_id()));
create policy own_searches on public.saved_searches for all
  using (user_id = (select public.app_user_id())) with check (user_id = (select public.app_user_id()));
create policy own_reports on public.correction_reports for select
  using (user_id = (select public.app_user_id()));
create policy submit_report on public.correction_reports for insert
  with check (user_id = (select public.app_user_id()) and status = 'open' and reviewer_id is null);
create policy manage_reports on public.correction_reports for all
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy audit_read on public.audit_log for select using ((select public.is_admin()));
create policy publish_read on public.publish_requests for select using ((select public.is_admin()));
create policy request_publish on public.publish_requests for insert
  with check ((select public.is_admin()) and requested_by = (select public.app_user_id()) and status = 'pending');
