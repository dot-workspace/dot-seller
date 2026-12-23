begin;

create table public.seller_traffic_signups (
  seller_event_id bigint primary key references public.seller_events(id) on delete cascade,
  visitor_id uuid not null,
  occurred_at timestamptz not null
);

create index seller_traffic_signups_occurred_idx on public.seller_traffic_signups (occurred_at);
alter table public.seller_traffic_signups enable row level security;
revoke all on public.seller_traffic_signups from public, anon, authenticated;
grant select, insert on public.seller_traffic_signups to service_role;

-- The genuine signup event is emitted only when record_seller_activity inserts a new profile.
create function public.capture_seller_traffic_signup()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare visitor text := nullif(current_setting('dot_seller.traffic_visitor', true), '');
begin
  if visitor is not null then
    insert into public.seller_traffic_signups (seller_event_id, visitor_id, occurred_at)
    values (new.id, visitor::uuid, new.created_at);
  end if;
  return new;
end;
$$;
revoke all on function public.capture_seller_traffic_signup() from public, anon, authenticated;

create trigger capture_seller_traffic_signup
after insert on public.seller_events
for each row when (new.event_type = 'signup')
execute function public.capture_seller_traffic_signup();

create function public.record_seller_activity_with_traffic(
  p_user uuid, p_email text, p_city text, p_region text, p_lat double precision,
  p_lng double precision, p_count integer, p_request uuid, p_visitor uuid
) returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform set_config('dot_seller.traffic_visitor', p_visitor::text, true);
  perform public.record_seller_activity(p_user, p_email, p_city, p_region, p_lat, p_lng, p_count, p_request);
  perform set_config('dot_seller.traffic_visitor', '', true);
end;
$$;

revoke all on function public.record_seller_activity_with_traffic(uuid,text,text,text,double precision,double precision,integer,uuid,uuid)
from public, anon, authenticated;
grant execute on function public.record_seller_activity_with_traffic(uuid,text,text,text,double precision,double precision,integer,uuid,uuid)
to service_role;

create function public.seller_traffic_period_insights(p_start date, p_end date)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with bounds as (
    select p_start::timestamp at time zone 'Asia/Kolkata' as from_at,
           (p_end + 1)::timestamp at time zone 'Asia/Kolkata' as to_at
    where p_end - p_start between 0 and 3659
  ), events as materialized (
    select e.* from public.seller_traffic_events e cross join bounds b
    where e.occurred_at >= b.from_at and e.occurred_at < b.to_at
  ), guests as (
    select visitor_id, min(occurred_at) as first_view
    from events where kind = 'page_view' and not signed_in group by visitor_id
  ), completions as materialized (
    select e.id, e.visitor_id, e.occurred_at,
           case
             when e.page in ('/meesho-label-cropper', '/meesho-6-labels-on-a4', '/meesho-courier-label-sorter',
                             '/merge-meesho-label-pdf') then e.page
             when e.kind = 'merge_pdf' then '/merge-meesho-label-pdf'
             else e.kind
           end as tool
    from events e join guests g on g.visitor_id = e.visitor_id
    where not e.signed_in and e.kind <> 'page_view' and e.occurred_at >= g.first_view
  ), attributed as (
    select distinct on (s.visitor_id) s.visitor_id, c.tool
    from public.seller_traffic_signups s
    cross join bounds b
    join completions c on c.visitor_id = s.visitor_id
      and c.occurred_at <= s.occurred_at
      and c.occurred_at >= s.occurred_at - interval '7 days'
    where s.occurred_at >= b.from_at and s.occurred_at < b.to_at
    order by s.visitor_id, s.occurred_at, s.seller_event_id, c.occurred_at desc, c.id desc
  ), by_tool as (
    select c.tool, count(distinct c.visitor_id) as completed,
           count(distinct a.visitor_id) as signups
    from completions c left join attributed a on a.visitor_id = c.visitor_id and a.tool = c.tool
    group by c.tool
  )
  select jsonb_build_object(
    'visitors', count(distinct visitor_id),
    'visits', count(distinct session_id),
    'views', count(*) filter (where kind = 'page_view'),
    'actions', count(*) filter (where kind <> 'page_view'),
    'funnel', jsonb_build_object(
      'guests', (select count(*) from guests),
      'completed', (select count(distinct visitor_id) from completions),
      'signups', (select count(*) from attributed),
      'tools', coalesce((select jsonb_agg(
         jsonb_build_object('tool', tool, 'completed', completed, 'signups', signups)
         order by signups desc, completed desc, tool) from by_tool), '[]'::jsonb)
    )
  ) from events;
$$;

revoke all on function public.seller_traffic_period_insights(date,date) from public, anon, authenticated;
grant execute on function public.seller_traffic_period_insights(date,date) to service_role;

commit;
