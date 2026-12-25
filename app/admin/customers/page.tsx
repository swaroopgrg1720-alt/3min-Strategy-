import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { usd } from "@/lib/challenges/shared";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { DataTable, EmptyState, Initials, Meta, PageHead, SearchBox, fmtDate, itemCls, smallBtn, td, type AdminSearch } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Customers | Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<AdminSearch> }) {
  const sp = await searchParams;
  await requireAdmin();
  const { data, error } = await supabaseAdmin().from("challenge_orders").select("customer_email,price_usd,status,created_at").order("created_at", { ascending: false }).limit(2000);
  const map = new Map<string, { email: string; count: number; last: string }>();
  for (const o of data ?? []) {
    const email = o.customer_email.toLowerCase();
    const c = map.get(email) ?? { email, count: 0, last: o.created_at };
    if (o.status === "not_paid") c.count += 1;
    map.set(email, c);
  }
  const q = (sp.q ?? "").trim().toLowerCase();
  const list = Array.from(map.values()).filter((c) => !q || c.email.includes(q));

  return (
    <>
      <PageHead eyebrow="People" title="Customers" text={`Everyone who has saved a challenge selection. ${map.size} in total. No payments are taken yet.`} />
      {error && <p role="alert" className="mb-6 rounded-2xl border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-300">Could not load customers. Try again.</p>}
      <SearchBox action="/admin/customers" q={sp.q} placeholder="Search by email" />
      {list.length === 0 ? <EmptyState title="No customers yet" text="They appear here after they save a challenge selection." /> : (
        <>
          <DataTable label="Customers" head={["Customer", "Unpaid selections", "Last selection", "Actions"]}>
            {list.map((c) => (
              <tr key={c.email} className="hover:bg-forest/10">
                <td className={td}><div className="flex items-center gap-3"><Initials text={c.email} /><p className="max-w-[260px] truncate font-medium">{c.email}</p></div></td>
                <td className={td}>{c.count}</td>
                <td className={`${td} whitespace-nowrap text-muted`}>{fmtDate(c.last)}</td>
                <td className={td}><a className={smallBtn} href={`mailto:${c.email}`}>Email</a></td>
              </tr>
            ))}
          </DataTable>
          <ul className="grid gap-4 md:hidden">
            {list.map((c) => (
              <li key={c.email} className={itemCls}>
                <div className="flex min-w-0 items-center gap-3"><Initials text={c.email} /><p className="min-w-0 break-all font-medium">{c.email}</p></div>
                <Meta cols="sm:grid-cols-2" items={[{ label: "Unpaid selections", value: c.count }, { label: "Last selection", value: fmtDate(c.last) }]} />
                <a className={`${smallBtn} mt-3`} href={`mailto:${c.email}`}>Email</a>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
