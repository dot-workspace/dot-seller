-- Optional: Run in Supabase SQL Editor to persist Dot Seller users, plans & live globe events permanently
create table if not exists seller_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  business_name text,
  city text,
  region text,
  lat double precision,
  lng double precision,
  plan text not null default 'Starter',
  mrr int not null default 0,
  labels_sorted int not null default 0,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists seller_events (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null, -- 'visitor' | 'pricing_view' | 'purchase'
  plan text,
  amount_inr int default 0,
  city text,
  region text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

alter table seller_profiles enable row level security;
alter table seller_events enable row level security;
