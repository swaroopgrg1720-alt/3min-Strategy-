-- Several conversations per visitor and per account (like a help-desk inbox). Run once.
drop index if exists public.chat_threads_user_idx;
create index if not exists chat_threads_user_idx2 on public.chat_threads (user_id) where user_id is not null;
alter table public.chat_threads add column if not exists subject text;
