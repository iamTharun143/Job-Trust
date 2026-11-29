begin;

alter table public.reports
  add constraint reports_id_status_key unique (id, status);

-- A public row can only survive a commit while its source report is approved.
-- Deferred validation lets moderation update the summary and report in either order.
alter table public.public_report_summaries
  add column publication_status text generated always as ('approved'::text) stored,
  drop constraint public_report_summaries_report_id_fkey,
  add constraint public_report_summaries_approved_report_fkey
    foreign key (report_id, publication_status) references public.reports (id, status)
    on delete cascade deferrable initially deferred;

commit;
