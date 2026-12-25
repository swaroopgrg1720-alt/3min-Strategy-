import type { Metadata } from "next";
import { FlashBanner, PageHead, fmtDateTime, field, panelCls, smallPrimary } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { listProducts } from "@/lib/challenges/db";
import { PRODUCT_TYPES, usd } from "@/lib/challenges/shared";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { saveProductAction } from "./actions";

export const metadata: Metadata = { title: "Challenges | Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdmin();
  const { ok, error } = await searchParams;
  const [products, requests] = await Promise.all([
    listProducts({ includeInactive: true }),
    supabaseAdmin().from("challenge_orders").select("ref,customer_email,product_id,price_usd,status,created_at").order("created_at", { ascending: false }).limit(20),
  ]);
  return (
    <>
      <PageHead eyebrow="Business" title="Challenges" text="Set each price and whether it is on sale. Changes show on the website straight away." />
      <FlashBanner ok={ok} error={error} />
      {!products.length && <p className="text-sm text-muted">No products could be loaded. Check that migration 015 has run.</p>}
      {PRODUCT_TYPES.map((t) => {
        const items = products.filter((p) => p.type === t.type);
        if (!items.length) return null;
        return (
          <section key={t.type} className={`mb-6 ${panelCls}`}>
            <h2 className="text-lg font-semibold">{t.name}</h2>
            <div className="mt-4 divide-y divide-line">
              {items.map((p) => (
                <form key={`${p.id}-${p.priceUsd}-${p.active}`} action={saveProductAction} className="flex flex-wrap items-center gap-3 py-3">
                  <input type="hidden" name="id" value={p.id} />
                  <span className="w-24 font-semibold">{usd(p.accountSize)}</span>
                  <label className="flex items-center gap-2 text-sm text-muted">Price $
                    <input name="price" defaultValue={p.priceUsd.toFixed(2)} inputMode="decimal" required className={`${field} !w-28`} aria-label={`Price for ${t.name} ${usd(p.accountSize)}`} />
                  </label>
                  <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p.active} className="h-5 w-5 accent-[#3d87ff]" />On sale</label>
                  <button className={smallPrimary}>Save</button>
                </form>
              ))}
            </div>
          </section>
        );
      })}
      <section className={panelCls}>
        <h2 className="text-lg font-semibold">Saved selections (not paid)</h2>
        {!requests.data?.length ? <p className="mt-2 text-sm text-muted">None yet.</p> : (
          <ul className="mt-3 divide-y divide-line text-sm">
            {requests.data.map((r) => (
              <li key={r.ref} className="flex flex-wrap justify-between gap-2 py-3">
                <span className="break-all">{r.customer_email}<span className="block text-xs text-muted">{r.ref} · {r.product_id}</span></span>
                <span className="text-right">{usd(Number(r.price_usd))}<span className="block text-xs text-muted">{fmtDateTime(r.created_at)}</span></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
