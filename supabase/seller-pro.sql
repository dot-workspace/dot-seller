begin;
create table if not exists public.seller_sku_costs (
  user_id uuid not null references public.seller_profiles(user_id) on delete cascade,
  sku text not null check (char_length(sku) between 1 and 256),
  unit_cost numeric(12,2) not null check (unit_cost between 0 and 10000000),
  primary key (user_id, sku)
);
alter table public.seller_sku_costs enable row level security;
revoke all on public.seller_sku_costs from public, anon, authenticated;
grant select, insert, update on public.seller_sku_costs to service_role;

create or replace function public.get_seller_profit_access(p_user uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select case when exists (
    select 1 from public.seller_profiles where user_id = p_user and plan = 'Seller Pro'
  ) then jsonb_build_object('pro', true, 'costs', coalesce((
    select jsonb_object_agg(sku, unit_cost) from public.seller_sku_costs where user_id = p_user
  ), '{}'::jsonb)) else jsonb_build_object('pro', false, 'costs', '{}'::jsonb) end;
$$;

create or replace function public.save_seller_sku_cost(p_user uuid, p_sku text, p_cost numeric)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.seller_profiles where user_id = p_user and plan = 'Seller Pro' for share;
  if not found then return false; end if;
  insert into public.seller_sku_costs (user_id, sku, unit_cost) values (p_user, p_sku, p_cost)
  on conflict (user_id, sku) do update set unit_cost = excluded.unit_cost;
  return true;
end;
$$;
revoke all on function public.get_seller_profit_access(uuid), public.save_seller_sku_cost(uuid,text,numeric)
from public, anon, authenticated;
grant execute on function public.get_seller_profit_access(uuid), public.save_seller_sku_cost(uuid,text,numeric)
to service_role;
commit;
