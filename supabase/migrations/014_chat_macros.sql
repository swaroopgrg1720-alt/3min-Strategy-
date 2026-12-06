-- Saved replies (macros) the team can insert into a chat reply. Managed from Settings. Run once.
create table if not exists public.chat_macros (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 60),
  body text not null check (char_length(body) between 1 and 2000),
  category text not null default 'General' check (char_length(category) between 1 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists chat_macros_cat_idx on public.chat_macros (category, title);
alter table public.chat_macros enable row level security;
