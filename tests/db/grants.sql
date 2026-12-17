grant select on public.destinations, public.universities, public.requirements, public.scholarships
  to build_reader, app_runtime;
grant execute on function public.is_editor() to build_reader;
grant execute on function public.profile_role(), public.is_editor(), public.is_admin() to app_runtime;
grant insert, update, delete on public.destinations, public.universities, public.requirements,
  public.scholarships to app_runtime;
grant select on public.profiles, public.audit_log, public.publish_requests to app_runtime;
grant update (display_name, role, target_level, english_test, score, budget_usd, home_country)
  on public.profiles to app_runtime;
grant select, insert, update, delete on public.saved_universities, public.saved_searches,
  public.correction_reports to app_runtime;
grant insert (requested_by, status) on public.publish_requests to app_runtime;
