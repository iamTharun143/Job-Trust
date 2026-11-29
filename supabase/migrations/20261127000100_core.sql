begin;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  locale text not null default 'en' check (locale in ('en', 'ta')),
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'moderator', 'admin')),
  created_at timestamptz not null default now()
);

create function public.jobtrust_init_account()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id) values (new.id) on conflict do nothing;
  insert into public.user_roles (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

revoke all on function public.jobtrust_init_account() from public, anon, authenticated;
create trigger jobtrust_init_account after insert on auth.users
for each row execute function public.jobtrust_init_account();

insert into public.profiles (user_id) select id from auth.users on conflict do nothing;
insert into public.user_roles (user_id) select id from auth.users on conflict do nothing;

create table public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  result_token_id uuid not null unique,
  score smallint check (score between 0 and 100),
  risk_level text not null check (
    risk_level = case
      when score is null then 'insufficient' when score < 20 then 'few'
      when score < 50 then 'caution' when score < 75 then 'high' else 'very-high' end
  ),
  score_override boolean not null,
  coverage jsonb not null check (jsonb_typeof(coverage) = 'object'),
  findings jsonb not null check (jsonb_typeof(findings) = 'array'),
  checks jsonb not null check (jsonb_typeof(checks) = 'array'),
  actions jsonb not null check (jsonb_typeof(actions) = 'array'),
  engine_version text not null check (char_length(engine_version) between 1 and 30),
  created_at timestamptz not null default now()
);

create index scans_owner_created_idx on public.scans (user_id, created_at desc, id desc);

create table public.rate_limits (
  bucket_key text not null check (bucket_key ~ '^[0-9a-f]{64}$'),
  window_start timestamptz not null,
  count integer not null check (count between 1 and 1000),
  expires_at timestamptz not null,
  primary key (bucket_key, window_start)
);
create index rate_limits_expiry_idx on public.rate_limits (expires_at);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.scans enable row level security;
alter table public.rate_limits enable row level security;

revoke all on public.profiles, public.user_roles, public.scans, public.rate_limits from public, anon, authenticated, service_role;
grant select on public.profiles, public.user_roles, public.scans to authenticated;
grant update (display_name, locale) on public.profiles to authenticated;
grant delete on public.scans to authenticated;
grant select, insert on public.scans to service_role;
grant select, insert, update, delete on public.user_roles to service_role;

create policy profile_owner_read on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy profile_owner_update on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy role_owner_read on public.user_roles for select to authenticated using ((select auth.uid()) = user_id);
create policy scan_owner_read on public.scans for select to authenticated using ((select auth.uid()) = user_id);
create policy scan_owner_delete on public.scans for delete to authenticated using ((select auth.uid()) = user_id);

create function public.consume_jobtrust_limit(p_key text, p_limit integer)
returns table (allowed boolean, retry_after integer)
language plpgsql security definer set search_path = ''
as $$
declare
  request_time timestamptz := statement_timestamp();
  window_time timestamptz := date_trunc('minute', request_time);
  window_end timestamptz := window_time + interval '1 minute';
  accepted boolean;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' or p_limit is null or p_limit not between 1 and 1000 then
    raise exception 'Invalid rate limit inputs' using errcode = '22023';
  end if;

  insert into public.rate_limits as bucket (bucket_key, window_start, count, expires_at)
  values (p_key, window_time, 1, window_end)
  on conflict (bucket_key, window_start) do update set count = bucket.count + 1
    where bucket.count < p_limit;
  accepted := found;

  delete from public.rate_limits as bucket
  where (bucket.bucket_key, bucket.window_start) in (
    select old.bucket_key, old.window_start from public.rate_limits as old
    where old.expires_at <= request_time
    order by old.expires_at limit 32 for update skip locked
  );

  return query select accepted, greatest(1, ceil(extract(epoch from window_end - request_time))::integer);
end;
$$;
revoke all on function public.consume_jobtrust_limit(text, integer) from public, anon, authenticated;
grant execute on function public.consume_jobtrust_limit(text, integer) to service_role;

commit;
