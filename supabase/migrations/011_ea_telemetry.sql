-- 011_ea_telemetry: live status and trade history reported by the EA, shown on the customer dashboard.
-- Same pattern as the other private tables: RLS on, no policies, no anon/authenticated access.
-- Only the server (service role) reads or writes them, after checking the license or the signed-in owner.

create table if not exists public.ea_status (
  license_id      uuid primary key references public.licenses(id) on delete cascade,
  mt5_account     text,
  broker_server   text,
  company         text,
  currency        text,
  balance         numeric(18,2),
  equity          numeric(18,2),
  symbol          text,
  timeframe       text,
  open_positions  integer not null default 0,
  state           text not null default 'unknown',   -- running | outside_session | spread_too_high | daily_limit | license_problem | stopped
  ea_version      text,
  last_seen       timestamptz not null default now()
);

create table if not exists public.ea_trades (
  id           bigint generated always as identity primary key,
  license_id   uuid not null references public.licenses(id) on delete cascade,
  position_id  bigint not null,                       -- MT5 position id, unique per account
  symbol       text not null,
  side         text not null check (side in ('buy','sell')),
  volume       numeric(12,2) not null,
  open_time    timestamptz not null,
  open_price   numeric(18,5) not null,
  sl           numeric(18,5),
  tp           numeric(18,5),
  close_time   timestamptz,
  close_price  numeric(18,5),
  profit       numeric(18,2),                         -- net of swap and commission once closed
  status       text not null default 'open' check (status in ('open','closed')),
  updated_at   timestamptz not null default now(),
  unique (license_id, position_id)
);

create index if not exists ea_trades_license_open_idx on public.ea_trades (license_id, open_time desc);

alter table public.ea_status enable row level security;
alter table public.ea_trades enable row level security;
revoke all on table public.ea_status, public.ea_trades from anon, authenticated;
