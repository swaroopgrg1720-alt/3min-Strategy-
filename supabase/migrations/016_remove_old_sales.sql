-- Removes the retired EA and indicator sales tables. Rows are copied to the private "archive" schema first.
create schema if not exists archive;
revoke all on schema archive from public, anon, authenticated;
create table archive.products as table public.products;
create table archive.licenses as table public.licenses;
create table archive.license_events as table public.license_events;

do $$
declare t text; n bigint;
begin
  foreach t in array array['orders','downloads','indicator_access','ea_status','ea_trades'] loop
    execute format('select count(*) from public.%I', t) into n;
    if n > 0 then raise exception 'Table % is not empty, nothing was removed', t; end if;
  end loop;
end $$;

drop function if exists public.fulfil_order(text,text,text,text,text);
drop function if exists public.fulfil_indicator_order(text);
drop table public.ea_status, public.ea_trades, public.downloads, public.license_events,
  public.indicator_access, public.orders, public.licenses, public.products;
drop function if exists public.products_single_current();
