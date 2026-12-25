-- VEYRA FUNDING challenge catalogue. Additive only: no existing table is changed. Safe to run once.
create table if not exists public.challenge_products (
  id text primary key,
  product_type text not null check (product_type in ('two_step','one_step','direct')),
  name text not null,
  account_size integer not null check (account_size > 0),
  price_usd numeric(10,2) not null check (price_usd > 0),
  phase1_target numeric(5,2),
  phase2_target numeric(5,2),
  daily_drawdown numeric(5,2) not null,
  max_drawdown numeric(5,2) not null,
  max_drawdown_trailing boolean not null default false,
  consistency_pct numeric(5,2),
  min_trading_days integer not null,
  profit_split numeric(5,2) not null,
  unlimited_period boolean not null default false,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (product_type, account_size)
);
alter table public.challenge_products enable row level security; -- no policies: server (service role) only

create table if not exists public.challenge_orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_email text not null,
  product_id text not null references public.challenge_products(id),
  price_usd numeric(10,2) not null,
  status text not null default 'not_paid' check (status in ('not_paid','cancelled')),
  created_at timestamptz not null default now()
);
create unique index if not exists challenge_orders_open_idx on public.challenge_orders (user_id, product_id) where status = 'not_paid';
create index if not exists challenge_orders_product_idx on public.challenge_orders (product_id);
alter table public.challenge_orders enable row level security;

create table if not exists public.challenge_product_changes (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.challenge_products(id),
  admin_email text not null,
  old_price numeric(10,2) not null,
  new_price numeric(10,2) not null,
  old_active boolean not null,
  new_active boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists challenge_product_changes_idx on public.challenge_product_changes (product_id, created_at desc);
alter table public.challenge_product_changes enable row level security;

-- Approved initial catalogue. Prices are written out one by one, never calculated.
insert into public.challenge_products
  (id, product_type, name, account_size, price_usd, phase1_target, phase2_target, daily_drawdown, max_drawdown, max_drawdown_trailing, consistency_pct, min_trading_days, profit_split, unlimited_period)
values
  ('two-step-2500','two_step','2-Step Challenge',2500,12.00,8,5,5,10,false,null,5,80,true),
  ('two-step-5000','two_step','2-Step Challenge',5000,24.00,8,5,5,10,false,null,5,80,true),
  ('two-step-10000','two_step','2-Step Challenge',10000,48.00,8,5,5,10,false,null,5,80,true),
  ('two-step-25000','two_step','2-Step Challenge',25000,120.00,8,5,5,10,false,null,5,80,true),
  ('two-step-50000','two_step','2-Step Challenge',50000,240.00,8,5,5,10,false,null,5,80,true),
  ('two-step-100000','two_step','2-Step Challenge',100000,480.00,8,5,5,10,false,null,5,80,true),
  ('two-step-200000','two_step','2-Step Challenge',200000,960.00,8,5,5,10,false,null,5,80,true),
  ('one-step-2500','one_step','1-Step Challenge',2500,16.50,9,null,3,6,false,null,5,80,true),
  ('one-step-5000','one_step','1-Step Challenge',5000,33.00,9,null,3,6,false,null,5,80,true),
  ('one-step-10000','one_step','1-Step Challenge',10000,66.00,9,null,3,6,false,null,5,80,true),
  ('one-step-25000','one_step','1-Step Challenge',25000,165.00,9,null,3,6,false,null,5,80,true),
  ('one-step-50000','one_step','1-Step Challenge',50000,330.00,9,null,3,6,false,null,5,80,true),
  ('one-step-100000','one_step','1-Step Challenge',100000,660.00,9,null,3,6,false,null,5,80,true),
  ('one-step-200000','one_step','1-Step Challenge',200000,1320.00,9,null,3,6,false,null,5,80,true),
  ('direct-2500','direct','Direct Funding',2500,45.00,null,null,4,7,true,20,5,80,false),
  ('direct-5000','direct','Direct Funding',5000,90.00,null,null,4,7,true,20,5,80,false),
  ('direct-10000','direct','Direct Funding',10000,180.00,null,null,4,7,true,20,5,80,false),
  ('direct-25000','direct','Direct Funding',25000,450.00,null,null,4,7,true,20,5,80,false),
  ('direct-50000','direct','Direct Funding',50000,900.00,null,null,4,7,true,20,5,80,false),
  ('direct-100000','direct','Direct Funding',100000,1800.00,null,null,4,7,true,20,5,80,false),
  ('direct-200000','direct','Direct Funding',200000,3600.00,null,null,4,7,true,20,5,80,false)
on conflict (id) do nothing;
