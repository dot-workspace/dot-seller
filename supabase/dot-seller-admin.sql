begin;

create table if not exists public.seller_profiles (
  user_id uuid primary key,
  email text not null,
  city text,
  region text,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  plan text not null default 'Starter' check (plan in ('Starter', 'Seller Pro')),
  labels_sorted bigint not null default 0,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.seller_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.seller_profiles(user_id) on delete cascade,
  event_type text not null check (event_type in ('signup', 'pro_granted', 'pro_revoked', 'labels')),
  request_id uuid unique,
  created_at timestamptz not null default now()
);

create table if not exists public.seller_coupons (
  code text primary key check (code ~ '^[A-Z0-9]{1,32}$'),
  discount_inr integer not null check (discount_inr between 10 and 249),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.seller_profiles enable row level security;
alter table public.seller_events enable row level security;
alter table public.seller_coupons enable row level security;
revoke all on public.seller_profiles, public.seller_events, public.seller_coupons from public, anon, authenticated;
grant select, insert, update on public.seller_profiles, public.seller_events, public.seller_coupons to service_role;

create or replace function public.record_seller_activity(
  p_user uuid, p_email text, p_city text, p_region text, p_lat double precision,
  p_lng double precision, p_count integer, p_request uuid
) returns void language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.seller_profiles (user_id, email, city, region, lat, lng)
  values (p_user, p_email, p_city, p_region, p_lat, p_lng)
  on conflict (user_id) do nothing;
  if found then
    insert into public.seller_events (user_id, event_type) values (p_user, 'signup');
  else
    update public.seller_profiles set email = p_email,
      city = coalesce(p_city, city), region = coalesce(p_region, region),
      lat = coalesce(p_lat, lat), lng = coalesce(p_lng, lng), last_seen_at = now()
    where user_id = p_user;
  end if;
  if p_count between 1 and 100000 and p_request is not null then
    insert into public.seller_events (user_id, event_type, request_id)
    values (p_user, 'labels', p_request) on conflict (request_id) do nothing;
    if found then
      update public.seller_profiles set labels_sorted = labels_sorted + p_count where user_id = p_user;
    end if;
  end if;
end;
$$;

create or replace function public.set_seller_pro(p_user uuid, p_grant boolean)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare next_plan text := case when p_grant then 'Seller Pro' else 'Starter' end;
begin
  update public.seller_profiles set plan = next_plan where user_id = p_user and plan <> next_plan;
  if found then
    insert into public.seller_events (user_id, event_type)
    values (p_user, case when p_grant then 'pro_granted' else 'pro_revoked' end);
    return true;
  end if;
  return exists (select 1 from public.seller_profiles where user_id = p_user);
end;
$$;

revoke all on function public.record_seller_activity(uuid,text,text,text,double precision,double precision,integer,uuid),
  public.set_seller_pro(uuid,boolean) from public, anon, authenticated;
grant execute on function public.record_seller_activity(uuid,text,text,text,double precision,double precision,integer,uuid),
  public.set_seller_pro(uuid,boolean) to service_role;

commit;
