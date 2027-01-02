-- Visit tracking for karan-portfolio.
--
-- Run this whole file in Supabase's SQL editor. It is safe to run again:
-- nothing here drops data, and the cron job is keyed by name so a second
-- run updates it instead of adding another.
--
-- Needs the pg_cron extension, which Supabase can also turn on from
-- Database > Extensions.

create extension if not exists pg_cron;


-- ---------------------------------------------------------------------------
-- The table
-- ---------------------------------------------------------------------------

-- One row per thing a visitor did. Only id, created_at, type and path are
-- always there. The length checks keep a bad caller from filling the table
-- with long strings.
create table if not exists public.events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),

  -- visit is the first page of a visit; page is every move after it.
  type        text not null
              constraint events_type_known
              check (type in ('visit', 'page', 'click',
                              'typed', 'resume_open', 'resume_download')),

  -- The path on this site, with no query or hash.
  path        text not null
              constraint events_path_length check (length(path) <= 300),

  -- What was clicked, or the word that was typed.
  label       text constraint events_label_length check (length(label) <= 80),

  -- Whether a typed word found a page. Null on every other type.
  found       boolean
              constraint events_found_only_typed
              check (found is null or type = 'typed'),

  -- Where the visit came from, as a short slug.
  ref         text constraint events_ref_length check (length(ref) <= 40),

  -- Never written for the EEA, the UK, Switzerland, or an unknown country.
  ip          inet,
  visitor     text constraint events_visitor_length check (length(visitor) <= 64),

  country     text constraint events_country_length check (length(country) <= 2),
  region      text constraint events_region_length check (length(region) <= 3),
  city        text constraint events_city_length check (length(city) <= 80),

  -- phone, tablet or computer, and a short browser name. The user agent
  -- itself is never stored.
  device      text constraint events_device_length check (length(device) <= 10),
  browser     text constraint events_browser_length check (length(browser) <= 20)
);

-- The reports read by day; record_event counts one visitor's recent rows.
create index if not exists events_created_at_idx
  on public.events (created_at desc);
create index if not exists events_visitor_created_at_idx
  on public.events (visitor, created_at desc);


-- ---------------------------------------------------------------------------
-- Who may touch it
-- ---------------------------------------------------------------------------

-- Row level security with no policies at all: nobody reaches the table
-- through the API. service_role is the one way in, because Supabase creates
-- that role with BYPASSRLS. Its grants below still apply.
alter table public.events enable row level security;

-- New Supabase projects hand anon and authenticated everything on a new
-- table in public, so take it all back by hand.
revoke all on table public.events from public;
revoke all on table public.events from anon;
revoke all on table public.events from authenticated;

-- insert to record, select for the reports and the rate limit.
grant insert, select on table public.events to service_role;


-- ---------------------------------------------------------------------------
-- Writing a row
-- ---------------------------------------------------------------------------

-- Saves one event. It saves nothing, and raises nothing, when this visitor
-- already has 300 events in the last hour or the table has 5000 in the last
-- day, so a flood costs one cheap count and stops there.
--
-- security invoker with an empty search_path: it runs as service_role and
-- every name in it is written out in full.
create or replace function public.record_event(
  p_type    text,
  p_path    text,
  p_label   text    default null,
  p_found   boolean default null,
  p_ref     text    default null,
  p_ip      inet    default null,
  p_country text    default null,
  p_region  text    default null,
  p_city    text    default null,
  p_device  text    default null,
  p_browser text    default null,
  p_visitor text    default null
) returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.events
    (type, path, label, found, ref,
     ip, visitor, country, region, city, device, browser)
  select
    p_type, p_path, p_label, p_found, p_ref,
    p_ip, p_visitor, p_country, p_region, p_city, p_device, p_browser
  where
    -- A visitor we cannot name cannot be counted, so only the day limit
    -- holds them back. Both counts stop at the limit.
    (
      p_visitor is null
      or (
        select count(*) from (
          select 1 from public.events
          where visitor = p_visitor
            and created_at > now() - interval '1 hour'
          limit 300
        ) recent
      ) < 300
    )
    and (
      select count(*) from (
        select 1 from public.events
        where created_at > now() - interval '24 hours'
        limit 5000
      ) today
    ) < 5000;
$$;

-- Same story as the table: take back the execute rights a new project adds.
revoke all on function public.record_event(
  text, text, text, boolean, text, inet, text, text, text, text, text, text
) from public;
revoke all on function public.record_event(
  text, text, text, boolean, text, inet, text, text, text, text, text, text
) from anon;
revoke all on function public.record_event(
  text, text, text, boolean, text, inet, text, text, text, text, text, text
) from authenticated;
grant execute on function public.record_event(
  text, text, text, boolean, text, inet, text, text, text, text, text, text
) to service_role;


-- ---------------------------------------------------------------------------
-- Forgetting the IP
-- ---------------------------------------------------------------------------

-- Once a day, clear the IP of anything older than 90 days. The rest of the
-- row stays. The old job is taken away first, so running this file again
-- leaves one job and not two.
do $cron$
begin
  if exists (select 1 from cron.job where jobname = 'events-forget-ip') then
    perform cron.unschedule('events-forget-ip');
  end if;

  perform cron.schedule(
    'events-forget-ip',
    '20 3 * * *',
    $job$
      update public.events
         set ip = null
       where ip is not null
         and created_at < now() - interval '90 days'
    $job$
  );
end
$cron$;


-- ---------------------------------------------------------------------------
-- The reports
-- ---------------------------------------------------------------------------

-- A schema of its own, so the reports are easy to read and easy to keep
-- away from anon and authenticated. Days are Asia/Kolkata days.
create schema if not exists reports;

revoke all on schema reports from public;
revoke all on schema reports from anon;
revoke all on schema reports from authenticated;
grant usage on schema reports to service_role;

-- Every view reads as whoever runs it, so none of them is a way around the
-- table's own rules.

-- Visits a day.
create or replace view reports.visits_by_day
with (security_invoker = on) as
  select (created_at at time zone 'Asia/Kolkata')::date as day,
         count(*) as visits
    from public.events
   where type = 'visit'
   group by day
   order by day desc;

-- Visits by city, busiest first.
create or replace view reports.visits_by_city
with (security_invoker = on) as
  select coalesce(city, 'unknown') as city,
         coalesce(region, '')      as region,
         coalesce(country, '')     as country,
         count(*) as visits,
         max(created_at) as last_seen
    from public.events
   where type = 'visit'
   group by city, region, country
   order by visits desc, city;

-- Where visits came from.
create or replace view reports.visits_by_ref
with (security_invoker = on) as
  select coalesce(ref, 'direct') as ref,
         count(*) as visits,
         max(created_at) as last_seen
    from public.events
   where type = 'visit'
   group by ref
   order by visits desc, ref;

-- People who came back, and how many visits each made.
create or replace view reports.repeat_visitors
with (security_invoker = on) as
  select visitor,
         count(*) as visits,
         min(created_at) as first_seen,
         max(created_at) as last_seen
    from public.events
   where type = 'visit'
     and visitor is not null
   group by visitor
  having count(*) > 1
   order by visits desc, last_seen desc;

-- Résumé opens and downloads, a day at a time.
create or replace view reports.resume_interest
with (security_invoker = on) as
  select (created_at at time zone 'Asia/Kolkata')::date as day,
         count(*) filter (where type = 'resume_open')     as opens,
         count(*) filter (where type = 'resume_download') as downloads
    from public.events
   where type in ('resume_open', 'resume_download')
   group by day
   order by day desc;

-- The words people typed over the name, and whether each one found a page.
create or replace view reports.typed_words
with (security_invoker = on) as
  select lower(label) as word,
         found,
         count(*) as times,
         max(created_at) as last_typed
    from public.events
   where type = 'typed'
     and label is not null
   group by lower(label), found
   order by times desc, word;

-- What gets clicked.
create or replace view reports.clicked_labels
with (security_invoker = on) as
  select label,
         count(*) as clicks,
         max(created_at) as last_clicked
    from public.events
   where type = 'click'
     and label is not null
   group by label
   order by clicks desc, label;

revoke all on all tables in schema reports from public;
revoke all on all tables in schema reports from anon;
revoke all on all tables in schema reports from authenticated;
grant select on all tables in schema reports to service_role;
