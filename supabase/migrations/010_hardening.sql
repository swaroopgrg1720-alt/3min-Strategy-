-- 010_hardening: tighter table privileges, FK indexes, faster RLS policies, one current product per name.
-- Already applied to the live project; safe to re-run.

-- 1. Table privileges. The site uses the service role for everything except the reads below,
--    so anon/authenticated only keep what RLS policies actually use.
revoke all on table
  public.admin_users, public.auth_attempts, public.chat_messages, public.chat_threads,
  public.downloads, public.license_events, public.products, public.orders,
  public.support_tickets, public.firms, public.journal_trades
from anon, authenticated;

grant select on public.orders to authenticated;
grant select on public.support_tickets to authenticated;
grant select on public.admin_users to authenticated;
grant select on public.firms to anon, authenticated;
grant insert, update, delete on public.firms to authenticated;               -- still gated by admin policies
grant select, insert, update, delete on public.journal_trades to authenticated; -- still gated by own-row policies

-- 2. Indexes on foreign keys
create index if not exists downloads_license_id_idx      on public.downloads (license_id);
create index if not exists downloads_product_id_idx      on public.downloads (product_id);
create index if not exists license_events_license_id_idx on public.license_events (license_id);
create index if not exists licenses_order_id_idx         on public.licenses (order_id);
create index if not exists orders_renew_license_id_idx   on public.orders (renew_license_id);

-- 3. RLS policies: evaluate auth functions once per query instead of once per row (same rules, same access)
alter policy "Admins can view their own profile" on public.admin_users
  using (((select auth.uid()) = user_id));

alter policy "Admins can create firms" on public.firms
  with check (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));
alter policy "Admins can delete firms" on public.firms
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));
alter policy "Admins can update firms" on public.firms
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));
alter policy "Admins can view all firms" on public.firms
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));

alter policy "own indicator access" on public.indicator_access
  using (lower(customer_email) = lower(((select auth.jwt()) ->> 'email')));
alter policy "own licenses" on public.licenses
  using (lower(customer_email) = lower(((select auth.jwt()) ->> 'email')));
alter policy "own orders" on public.orders
  using (lower(customer_email) = lower(((select auth.jwt()) ->> 'email')));
alter policy "own tickets" on public.support_tickets
  using (lower(customer_email) = lower(((select auth.jwt()) ->> 'email')));

alter policy "own trades read" on public.journal_trades
  using (user_id = (select auth.uid()));
alter policy "own trades insert" on public.journal_trades
  with check (user_id = (select auth.uid()));
alter policy "own trades update" on public.journal_trades
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter policy "own trades delete" on public.journal_trades
  using (user_id = (select auth.uid()));

-- 4. Publishing a version is now safe in one statement: making a product current automatically
--    un-currents the old one (same product name) in the same transaction, so a failed insert can
--    never leave customers with no download.
create or replace function public.products_single_current()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.is_current then
    update public.products set is_current = false
    where is_current and name = new.name and id <> new.id;
  end if;
  return new;
end $$;

drop trigger if exists products_single_current on public.products;
create trigger products_single_current
  before insert or update of is_current on public.products
  for each row when (new.is_current)
  execute function public.products_single_current();
