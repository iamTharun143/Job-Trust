begin;

create function public.jobtrust_verified_user()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users
    where id = (select auth.uid()) and email_confirmed_at is not null
  );
$$;

revoke all on function public.jobtrust_verified_user() from public, anon, authenticated;
grant execute on function public.jobtrust_verified_user() to authenticated;

revoke select (id, sanitized_summary, category, published_at) on public.public_report_summaries from anon;
alter policy public_summary_read on public.public_report_summaries to authenticated;

create policy verified_account on public.profiles as restrictive for all to authenticated
  using ((select public.jobtrust_verified_user())) with check ((select public.jobtrust_verified_user()));
create policy verified_account on public.user_roles as restrictive for all to authenticated
  using ((select public.jobtrust_verified_user())) with check ((select public.jobtrust_verified_user()));
create policy verified_account on public.scans as restrictive for all to authenticated
  using ((select public.jobtrust_verified_user())) with check ((select public.jobtrust_verified_user()));
create policy verified_account on public.reports as restrictive for all to authenticated
  using ((select public.jobtrust_verified_user())) with check ((select public.jobtrust_verified_user()));
create policy verified_account on public.public_report_summaries as restrictive for all to authenticated
  using ((select public.jobtrust_verified_user())) with check ((select public.jobtrust_verified_user()));
create policy verified_account on public.moderation_actions as restrictive for all to authenticated
  using ((select public.jobtrust_verified_user())) with check ((select public.jobtrust_verified_user()));

create or replace function public.jobtrust_init_account()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, nullif(btrim(left(new.raw_user_meta_data ->> 'display_name', 80)), ''))
  on conflict do nothing;
  insert into public.user_roles (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create or replace function public.withdraw_jobtrust_report(p_report uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if not public.jobtrust_verified_user() then return false; end if;

  update public.reports set status = 'withdrawn', updated_at = now()
    where id = p_report and reporter_id = actor and status <> 'withdrawn';
  if not found then return exists (
    select 1 from public.reports where id = p_report and reporter_id = actor and status = 'withdrawn'
  ); end if;

  delete from public.public_report_summaries where report_id = p_report;
  insert into public.moderation_actions (moderator_id, report_id, action, reason)
  values (actor, p_report, 'withdraw', 'Withdrawn by the reporter.');
  return true;
end;
$$;

commit;
