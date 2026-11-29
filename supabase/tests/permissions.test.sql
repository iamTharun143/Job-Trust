begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(37);

insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000001', 'owner-a@example.com', now()),
  ('00000000-0000-4000-8000-000000000002', 'owner-b@example.com', now()),
  ('00000000-0000-4000-8000-000000000003', 'moderator@example.com', now()),
  ('00000000-0000-4000-8000-000000000004', 'administrator@example.com', now()),
  ('00000000-0000-4000-8000-000000000005', 'pending@example.com', null);
update public.user_roles set role = 'moderator' where user_id = '00000000-0000-4000-8000-000000000003';
update public.user_roles set role = 'admin' where user_id = '00000000-0000-4000-8000-000000000004';

insert into public.reports (id, reporter_id, category, redacted_narrative) values (
  '00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000001',
  'Upfront fee', 'Fictional test report about a fee requested before an interview.'
);

select throws_ok($sql$
  do $guard$
  begin
    insert into public.public_report_summaries (report_id, sanitized_summary, category)
    values ('00000000-0000-4000-8000-000000000011', 'Fictional summary that should stay private.', 'Upfront fee');
    set constraints public.public_report_summaries_approved_report_fkey immediate;
  end
  $guard$
$sql$, '23503', null, 'A pending report cannot create a committed public summary');

set local role service_role;
select ok(public.save_jobtrust_scan(
  '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000021', now() + interval '15 minutes',
  '{"score":0,"riskLevel":"few","override":false,"coverage":{},"findings":[],"checks":[],"recommendedActions":[],"engineVersion":"test"}'
) is not null, 'Server saves its computed result');
select is(
  public.save_jobtrust_scan(
    '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000021', now() + interval '15 minutes', '{}'
  ),
  (select id from public.scans where result_token_id = '00000000-0000-4000-8000-000000000021'),
  'Retry returns the existing scan ID'
);
select ok((select allowed from public.consume_jobtrust_limit(repeat('a', 64), 1)), 'First request consumes the bucket');
select ok((select not allowed and retry_after between 1 and 60 from public.consume_jobtrust_limit(repeat('a', 64), 1)),
  'Second request gets a bounded retry interval');

set local role anon;
select throws_ok('select id from public.scans', '42501', null, 'Guest cannot read private scans');
select throws_ok('select id from public.reports', '42501', null, 'Guest cannot read raw reports');
select throws_ok('select id from public.public_report_summaries', '42501', null, 'Guest cannot read community summaries');
select throws_ok('select report_id from public.public_report_summaries', '42501', null, 'Public cannot read source report IDs');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select is((select count(*) from public.scans), 0::bigint, 'User B cannot read user A’s scan');
with deleted as (delete from public.scans returning id)
select is((select count(*) from deleted), 0::bigint, 'User B cannot delete user A’s scan');
select is((select count(*) from public.reports), 0::bigint, 'User B cannot read user A’s report');
select ok(not public.withdraw_jobtrust_report('00000000-0000-4000-8000-000000000011'), 'User B cannot withdraw user A’s report');
select is((select count(*) from public.profiles), 1::bigint, 'User B sees only their own profile');
select throws_ok($sql$update public.user_roles set role = 'admin'$sql$, '42501', null, 'Ordinary user cannot change roles');
select throws_ok('insert into public.scans default values', '42501', null, 'Ordinary user cannot insert a score');
select throws_ok('insert into public.reports default values', '42501', null, 'Ordinary user cannot bypass report validation');
select throws_ok($sql$select public.consume_jobtrust_limit(repeat('a', 64), 25)$sql$, '42501', null, 'Browser cannot call the service limiter');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select is((select count(*) from public.scans), 1::bigint, 'Owner reads their saved scan');
select is((select status from public.reports where id = '00000000-0000-4000-8000-000000000011'), 'pending', 'Owner reads their report status');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000003';
select is((select count(*) from public.reports), 1::bigint, 'Moderator can read the review queue');
select throws_ok(
  $sql$select public.moderate_jobtrust_report('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000011', 'reject', 'Direct browser write')$sql$,
  '42501', null, 'Staff browser cannot bypass server redaction'
);
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000004';
select is((select count(*) from public.reports), 1::bigint, 'Admin can read the review queue');

set local role service_role;
select throws_ok(
  $sql$select public.moderate_jobtrust_report('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000011', 'reject', 'Wrong role')$sql$,
  '42501', null, 'Privileged RPC still checks the actor role'
);
select throws_ok(
  $sql$select public.moderate_jobtrust_report('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000011', 'approve', 'Fictional review', 'Short')$sql$,
  '23514', null, 'Invalid public summary fails the transaction'
);
select is(public.moderate_jobtrust_report(
  '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000011', 'approve',
  'Fictional approval reason.', 'An applicant was asked for a fee before the interview.'
), 'approved', 'Approval succeeds after the invalid transaction rolls back');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000005';
select is((select count(id) from public.public_report_summaries), 0::bigint, 'Unconfirmed account cannot read approved summaries');
select is((select count(*) from public.profiles), 0::bigint, 'Unconfirmed account cannot read its profile');
select ok(not public.withdraw_jobtrust_report('00000000-0000-4000-8000-000000000011'), 'Unconfirmed account cannot run report withdrawal');
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select is((select sanitized_summary from public.public_report_summaries),
  'An applicant was asked for a fee before the interview.', 'Public reads only the published summary');

set local role service_role;
select is(public.moderate_jobtrust_report(
  '00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000011', 'unpublish', 'Return to review.'
), 'pending', 'Admin unpublishes the approved summary');

set local role authenticated;
select is((select count(id) from public.public_report_summaries), 0::bigint, 'Unpublish removes public visibility');

set local role service_role;
do $fixture$
begin
  perform public.moderate_jobtrust_report(
    '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000011', 'approve',
    'Fictional republish.', 'An applicant was asked for a fee before the interview.'
  );
end
$fixture$;
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select ok(public.withdraw_jobtrust_report('00000000-0000-4000-8000-000000000011'), 'Owner can withdraw an approved report');

reset role;
insert into public.reports (id, reporter_id, category, redacted_narrative) values (
  '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000001',
  'Upfront fee', 'Fictional second report about a fee requested before an interview.'
);
select is(public.moderate_jobtrust_report(
  '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000012', 'approve',
  'Fictional deletion fixture.', 'An applicant was asked for a fee during recruitment.'
), 'approved', 'Account deletion fixture has an active public summary');
delete from auth.users where id = '00000000-0000-4000-8000-000000000001';
select ok(
  (select count(*) from public.scans) = 0 and (select count(*) from public.reports) = 0
  and (select count(*) from public.public_report_summaries) = 0,
  'Account deletion removes scans, private reports and public summaries'
);
select is((select count(*) from public.moderation_actions where report_id is null), 5::bigint,
  'Decisions survive deletion with report references cleared');
delete from auth.users where id = '00000000-0000-4000-8000-000000000003';
select is((select count(*) from public.moderation_actions where moderator_id is null), 4::bigint,
  'Removal clears deleted actor references without deleting decisions');

select * from finish();
rollback;
