import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { licenseState } from "@/lib/licensing/service";
import { Actions, Badge, DataTable, EmptyState, FlashBanner, Initials, Meta, PageHead, SearchBox, fmtDate, itemCls, licenseTone, smallBtn, td, type AdminSearch } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Customers | Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<AdminSearch> }) {
  const sp = await searchParams;
  await requireAdmin();
  const db = supabaseAdmin();
  const [lics, orders] = await Promise.all([
    db.from("licenses").select("customer_email,plan,status,expiration_date,mt5_account,created_at").limit(2000),
    db.from("orders").select("customer_email,amount_usd,order_status,created_at").order("created_at", { ascending: false }).limit(2000),
  ]);
  type C = { email: string; licenses: NonNullable<typeof lics.data>; orders: NonNullable<typeof orders.data> };
  const map = new Map<string, C>();
  const get = (e: string) => { const k = e.toLowerCase(); if (!map.has(k)) map.set(k, { email: k, licenses: [], orders: [] }); return map.get(k)!; };
  (lics.data ?? []).forEach((l) => get(l.customer_email).licenses.push(l));
  (orders.data ?? []).forEach((o) => get(o.customer_email).orders.push(o));
  const q = (sp.q ?? "").trim().toLowerCase();
  const list = Array.from(map.values()).filter((c) => !q || c.email.includes(q)).sort((a, b) => (b.orders[0]?.created_at ?? "").localeCompare(a.orders[0]?.created_at ?? ""));

  return (
    <>
      <PageHead eyebrow="People" title="Customers" text={`Everyone who has a license or started a checkout. ${map.size} in total.`} />
      <FlashBanner ok={sp.ok} info={sp.info} error={sp.error} />
      <SearchBox action="/admin/customers" q={sp.q} placeholder="Search by email" />
      {list.length === 0 ? <EmptyState title="No customers yet" text="They appear here after their first checkout." /> : (
        <>
          <DataTable label="Customers" head={["Customer", "Licenses", "Orders", "Paid", "Last order", "Actions"]}>
            {list.map((c) => {
              const paid = c.orders.filter((o) => o.order_status === "confirmed");
              const total = paid.reduce((s, o) => s + Number(o.amount_usd || 0), 0);
              const best = c.licenses.map((l) => licenseState(l)).sort((a, b) => (a === "active" ? -1 : b === "active" ? 1 : 0))[0];
              return (
                <tr key={c.email} className="hover:bg-forest/10">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Initials text={c.email} />
                      <div className="flex min-w-0 flex-col items-start gap-1">
                        <p className="max-w-[260px] truncate font-medium">{c.email}</p>
                        {best ? <Badge tone={licenseTone(best)}>{best[0].toUpperCase() + best.slice(1)}</Badge> : <Badge>No license</Badge>}
                      </div>
                    </div>
                  </td>
                  <td className={td}>{c.licenses.length}</td>
                  <td className={td}>{c.orders.length}</td>
                  <td className={`${td} font-semibold text-accent`}>${total.toFixed(2)}</td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{fmtDate(c.orders[0]?.created_at)}</td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-2">
                      <Link className={smallBtn} href={`/admin/licenses?q=${encodeURIComponent(c.email)}`}>Licenses</Link>
                      <Link className={smallBtn} href={`/admin/orders?q=${encodeURIComponent(c.email)}`}>Orders</Link>
                      <a className={smallBtn} href={`mailto:${c.email}`}>Email</a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </DataTable>
          <ul className="grid gap-4 md:hidden">
          {list.map((c) => {
            const paid = c.orders.filter((o) => o.order_status === "confirmed");
            const total = paid.reduce((s, o) => s + Number(o.amount_usd || 0), 0);
            const best = c.licenses.map((l) => licenseState(l)).sort((a, b) => (a === "active" ? -1 : b === "active" ? 1 : 0))[0];
            return (
              <li key={c.email} className={itemCls}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Initials text={c.email} />
                    <p className="min-w-0 break-all font-medium">{c.email}</p>
                  </div>
                  {best ? <Badge tone={licenseTone(best)}>{best[0].toUpperCase() + best.slice(1)}</Badge> : <Badge>No license</Badge>}
                </div>
                <Meta cols="sm:grid-cols-4" items={[
                  { label: "Licenses", value: c.licenses.length },
                  { label: "Orders", value: c.orders.length },
                  { label: "Paid", value: <span className="text-accent">${total.toFixed(2)}</span> },
                  { label: "Last order", value: fmtDate(c.orders[0]?.created_at) },
                ]} />
                <Actions>
                  <Link className={smallBtn} href={`/admin/licenses?q=${encodeURIComponent(c.email)}`}>Licenses</Link>
                  <Link className={smallBtn} href={`/admin/orders?q=${encodeURIComponent(c.email)}`}>Orders</Link>
                  <a className={smallBtn} href={`mailto:${c.email}`}>Email</a>
                </Actions>
              </li>
            );
          })}
          </ul>
        </>
      )}
    </>
  );
}
