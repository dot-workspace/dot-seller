create table public.seller_traffic_events (
  id uuid primary key,
  occurred_at timestamptz not null default now(),
  visitor_id uuid not null,
  session_id uuid not null,
  page varchar(80) not null,
  kind text not null check (kind in ('page_view', 'crop_pdf', 'sort_pdf', 'courier_zip', 'merge_pdf', 'picklist')),
  signed_in boolean not null default false,
  country varchar(2),
  city varchar(100),
  device varchar(12) not null,
  source varchar(125) not null
);

create index seller_traffic_events_occurred_idx on public.seller_traffic_events (occurred_at);

alter table public.seller_traffic_events enable row level security;
revoke all on public.seller_traffic_events from public, anon, authenticated;
grant select, insert on public.seller_traffic_events to service_role;

create function public.seller_traffic_report(p_start date, p_end date, p_bucket text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with bounds as (
    select p_start::timestamp as first_day, (p_end + 1)::timestamp as after_last_day,
           case p_bucket when 'hour' then interval '1 hour' when 'day' then interval '1 day' else interval '1 month' end as step
    where p_end - p_start between 0 and 3659 and p_bucket in ('hour', 'day', 'month')
  ), events as materialized (
    select e.*, e.occurred_at at time zone 'Asia/Kolkata' as local_time
    from public.seller_traffic_events e cross join bounds b
    where e.occurred_at >= (b.first_day at time zone 'Asia/Kolkata')
      and e.occurred_at < (b.after_last_day at time zone 'Asia/Kolkata')
  ), buckets as (
    select date_trunc(p_bucket, local_time) as bucket,
           count(distinct visitor_id) as visitors,
           count(*) filter (where kind = 'page_view') as views,
           count(*) filter (where kind <> 'page_view') as actions
    from events group by 1
  ), timeline as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'label', to_char(t.bucket, case p_bucket when 'hour' then 'YYYY-MM-DD HH24:MI' when 'day' then 'YYYY-MM-DD' else 'YYYY-MM' end),
      'visitors', coalesce(v.visitors, 0), 'views', coalesce(v.views, 0), 'actions', coalesce(v.actions, 0)
    ) order by t.bucket), '[]'::jsonb) as trend
    from bounds b cross join lateral generate_series(
      date_trunc(p_bucket, b.first_day),
      date_trunc(p_bucket, b.after_last_day - interval '1 second'),
      b.step
    ) t(bucket) left join buckets v using (bucket)
  ), metrics as (
    select count(distinct visitor_id) as visitors,
           count(distinct visitor_id) filter (where signed_in) as signed_in_visitors,
           count(distinct session_id) as visits,
           count(*) filter (where kind = 'page_view') as views,
           count(*) filter (where kind <> 'page_view') as actions
    from events
  ), breakdown_rows as (
    select dimension, label, count(*) as count
    from events cross join lateral (values
      ('pages', case when kind = 'page_view' then page end),
      ('sources', case when kind = 'page_view' then source end),
      ('devices', case when kind = 'page_view' then device end),
      ('countries', case when kind = 'page_view' then coalesce(country, 'Unknown') end),
      ('locations', case when kind = 'page_view' then
        case when city is not null and country is not null then city || ', ' || country
             when country is not null then 'Unknown city, ' || country else 'Unknown' end end),
      ('tools', case when kind <> 'page_view' then kind end)
    ) d(dimension, label)
    where label is not null
    group by dimension, label
  ), ranked as (
    select *, row_number() over (partition by dimension order by count desc, label) as rank
    from breakdown_rows
  ), breakdowns as (
    select dimension, jsonb_agg(jsonb_build_object('label', label, 'count', count) order by rank) as entries
    from ranked where rank <= 20 group by dimension
  )
  select jsonb_build_object(
    'visitors', visitors, 'signedInVisitors', signed_in_visitors,
    'guestVisitors', visitors - signed_in_visitors, 'visits', visits, 'views', views, 'actions', actions,
    'trend', timeline.trend, 'pages', '[]'::jsonb, 'locations', '[]'::jsonb,
    'countries', '[]'::jsonb, 'sources', '[]'::jsonb, 'devices', '[]'::jsonb, 'tools', '[]'::jsonb
  ) || coalesce((select jsonb_object_agg(dimension, entries) from breakdowns), '{}'::jsonb)
  from metrics cross join timeline;
$$;

revoke all on function public.seller_traffic_report(date, date, text) from public, anon, authenticated;
grant execute on function public.seller_traffic_report(date, date, text) to service_role;
