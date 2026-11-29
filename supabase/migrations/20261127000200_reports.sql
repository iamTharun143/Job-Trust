begin;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('Upfront fee', 'Impersonation', 'Sensitive information', 'Other')),
  redacted_narrative text not null check (char_length(redacted_narrative) between 30 and 2000),
  claimed_company_private text check (char_length(claimed_company_private) <= 120),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_owner_created_idx on public.reports (reporter_id, created_at desc, id desc);
create index reports_status_created_idx on public.reports (status, created_at desc, id desc);

create table public.public_report_summaries (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null unique references public.reports(id) on delete cascade,
  sanitized_summary text not null check (char_length(sanitized_summary) between 30 and 1200),
  category text not null check (category in ('Upfront fee', 'Impersonation', 'Sensitive information', 'Other')),
  published_at timestamptz not null default now()
);
create index summaries_published_idx on public.public_report_summaries (published_at desc, id desc);
create index summaries_category_idx on public.public_report_summaries (category, published_at desc, id desc);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid references auth.users(id) on delete set null,
  report_id uuid references public.reports(id) on delete set null,
  action text not null check (action in ('approve', 'reject', 'unpublish', 'withdraw')),
  reason text not null check (char_length(reason) between 1 and 500),
  created_at timestamptz not null default now()
);
create index moderation_created_idx on public.moderation_actions (created_at desc, id desc);
create index moderation_actor_idx on public.moderation_actions (moderator_id);
create index moderation_report_idx on public.moderation_actions (report_id);

alter table public.reports enable row level security;
alter table public.public_report_summaries enable row level security;
alter table public.moderation_actions enable row level security;

revoke all on public.reports, public.public_report_summaries, public.moderation_actions from public, anon, authenticated, service_role;
grant select on public.reports, public.moderation_actions to authenticated;
grant insert (reporter_id, category, redacted_narrative, claimed_company_private) on public.reports to service_role;
grant select (id, sanitized_summary, category, published_at) on public.public_report_summaries to anon, authenticated;

create policy report_owner_or_staff_read on public.reports for select to authenticated using (
  reporter_id = (select auth.uid()) or exists (
    select 1 from public.user_roles where user_id = (select auth.uid()) and role in ('moderator', 'admin')
  )
);
create policy public_summary_read on public.public_report_summaries for select to anon, authenticated using (true);
create policy audit_staff_read on public.moderation_actions for select to authenticated using (
  exists (select 1 from public.user_roles where user_id = (select auth.uid()) and role in ('moderator', 'admin'))
);

create function public.withdraw_jobtrust_report(p_report uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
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

create function public.moderate_jobtrust_report(p_actor uuid, p_report uuid, p_action text, p_reason text, p_summary text default null)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  report public.reports%rowtype;
  new_status text;
begin
  perform 1 from public.user_roles where user_id = p_actor and role in ('moderator', 'admin') for share;
  if not found then raise exception 'Staff access required' using errcode = '42501'; end if;

  select * into report from public.reports where id = p_report for update;
  if not found then return null; end if;

  if p_action = 'approve' and report.status = 'pending' then
    new_status := 'approved';
    insert into public.public_report_summaries (report_id, sanitized_summary, category)
    values (p_report, p_summary, report.category);
  elsif p_action = 'reject' and report.status = 'pending' then
    new_status := 'rejected';
  elsif p_action = 'unpublish' and report.status = 'approved' then
    new_status := 'pending';
    delete from public.public_report_summaries where report_id = p_report;
  else
    raise exception 'Invalid moderation transition' using errcode = '22023';
  end if;

  update public.reports set status = new_status, updated_at = now() where id = p_report;
  insert into public.moderation_actions (moderator_id, report_id, action, reason)
  values (p_actor, p_report, p_action, p_reason);
  return new_status;
end;
$$;

revoke all on function public.withdraw_jobtrust_report(uuid) from public, anon, authenticated;
grant execute on function public.withdraw_jobtrust_report(uuid) to authenticated;
revoke all on function public.moderate_jobtrust_report(uuid, uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.moderate_jobtrust_report(uuid, uuid, text, text, text) to service_role;

commit;
