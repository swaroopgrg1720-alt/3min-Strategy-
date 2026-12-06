-- Inbox features: snooze, close time, AI assistant routing and internal notes. Run once.
alter table public.chat_threads add column if not exists snoozed_until timestamptz;
alter table public.chat_threads add column if not exists closed_at timestamptz;
alter table public.chat_threads add column if not exists assistant text not null default 'auto';
alter table public.chat_threads drop constraint if exists chat_threads_assistant_check;
alter table public.chat_threads add constraint chat_threads_assistant_check check (assistant in ('auto','sales','setup','accounts','human'));
alter table public.chat_messages add column if not exists assistant text;

-- Internal notes: visible to admins only. Kept in their own table so visitors can never read them.
create table if not exists public.chat_notes (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.chat_threads(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists chat_notes_thread_idx on public.chat_notes (thread_id, created_at);
alter table public.chat_notes enable row level security;
