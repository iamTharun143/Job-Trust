begin;

create table public.scan_token_claims (
  token_id uuid primary key,
  expires_at timestamptz not null
);
create index scan_token_claims_expiry_idx on public.scan_token_claims (expires_at);
alter table public.scan_token_claims enable row level security;
revoke all on public.scan_token_claims from public, anon, authenticated, service_role;
revoke insert on public.scans from service_role;

create function public.save_jobtrust_scan(p_user uuid, p_token uuid, p_expiry timestamptz, p_result jsonb)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  saved uuid;
begin
  if p_expiry is null or p_expiry <= statement_timestamp() or p_expiry > statement_timestamp() + interval '21 minutes' then
    raise exception 'Invalid token expiry' using errcode = '22023';
  end if;

  insert into public.scan_token_claims (token_id, expires_at) values (p_token, p_expiry)
    on conflict do nothing;
  if found then
    insert into public.scans (user_id, result_token_id, score, risk_level, score_override, coverage, findings, checks, actions, engine_version)
    values (
      p_user, p_token, (p_result->>'score')::smallint, p_result->>'riskLevel', (p_result->>'override')::boolean,
      p_result->'coverage', p_result->'findings', p_result->'checks', p_result->'recommendedActions', p_result->>'engineVersion'
    ) returning id into saved;
  else
    select id into saved from public.scans where user_id = p_user and result_token_id = p_token;
  end if;

  delete from public.scan_token_claims where token_id in (
    select token_id from public.scan_token_claims where expires_at <= statement_timestamp()
    order by expires_at limit 32 for update skip locked
  );
  return saved;
end;
$$;

revoke all on function public.save_jobtrust_scan(uuid, uuid, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.save_jobtrust_scan(uuid, uuid, timestamptz, jsonb) to service_role;
commit;
