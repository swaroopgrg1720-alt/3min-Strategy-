import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { licenseState } from "@/lib/licensing/service";
import { site } from "@/lib/config/site";
import { Badge, EmptyState, FlashBanner, Initials, Ico, OrderBadge, Panel, PageHead, Stat, fmtDateTime, relDays, type AdminSearch } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const DAY = 86_400_000;
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export default async function Page({ searchParams }: { searchParams: Promise<AdminSearch> }) {
  const sp = await searchParams;
  await requireAdmin();
  const db = supabaseAdmin();
  const [orders, lics, tickets, product] = await Promise.all([
    db.from("orders").select("order_id,customer_email,plan,months,amount_usd,order_status,created_at").order("created_at", { ascending: false }).limit(500),
    db.from("licenses").select("id,license_ref,customer_email,plan,expiration_date,status").order("created_at", { ascending: false }).limit(1000),
    db.from("support_tickets").select("id", { count: "exact", head: true }).eq("status", "open"),
    db.from("products").select("version,storage_path,created_at").eq("is_current", true).maybeSingle(),
  ]);
  const dbError = orders.error?.message || lics.error?.message;
  const o = orders.data ?? [];
  const l = lics.data ?? [];
  const now = Date.now();
  const paid = o.filter((x) => x.order_status === "confirmed");
  const revenue = paid.reduce((s, x) => s + Number(x.amount_usd || 0), 0);
  const active = l.filter((x) => licenseState(x) === "active");
  const expiring = l.filter((x) => x.plan === "monthly" && licenseState(x) === "active" && x.expiration_date && new Date(x.expiration_date).getTime() - now < 7 * DAY);
  const review = o.filter((x) => x.order_status === "payment_detected");
  const awaiting = o.filter((x) => x.order_status === "pending");
  const customers = new Set([...l.map((x) => x.customer_email.toLowerCase()), ...o.map((x) => x.customer_email.toLowerCase())]).size;
  const openTickets = tickets.count ?? 0;

  // Paid revenue for each of the last 14 days (UTC), for the bar chart.
  const byDay = new Map<string, number>();
  for (const x of paid) {
    const k = dayKey(new Date(x.created_at));
    byDay.set(k, (byDay.get(k) ?? 0) + Number(x.amount_usd || 0));
  }
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now - (13 - i) * DAY);
    return { key: dayKey(d), label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), value: byDay.get(dayKey(d)) ?? 0 };
  });
  const max = Math.max(...days.map((d) => d.value), 1);
  const last14 = days.reduce((s, d) => s + d.value, 0);

  const checks = [
    { ok: !dbError, label: "Database connected" },
    { ok: !!process.env.CRYPTO_PAYMENT_API_KEY, label: "CryptoPayr key set" },
    { ok: !/localhost|127\.0\.0\.1/.test(site.url), label: "Website address is not localhost" },
    { ok: !!process.env.LICENSE_RESPONSE_SECRET && !!process.env.LICENSE_KEY_PEPPER && !!process.env.LICENSE_ENCRYPTION_KEY, label: "License secrets set" },
    { ok: !!process.env.EMAIL_API_KEY && !!process.env.EMAIL_FROM, label: "Email provider set (alerts and customer emails)" },
    { ok: !!product.data, label: "EA file published for customers" },
  ];
  const attention = [
    review.length > 0 && { href: "/admin/orders?status=review", text: "Payments that need a manual check", count: review.length },
    expiring.length > 0 && { href: "/admin/licenses?state=active", text: "Monthly licenses ending within 7 days", count: expiring.length },
    openTickets > 0 && { href: "/admin/support", text: "Open support tickets", count: openTickets },
    !product.data && { href: "/admin/downloads", text: "Publish your EA so customers can download it", count: null },
  ].filter(Boolean) as { href: string; text: string; count: number | null }[];

  return (
    <>
      <PageHead eyebrow="Overview" title="Business overview" text="Sales, licenses, customers and anything that needs your attention.">
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/chat" className="btn btn-ghost !min-h-[42px] !py-2 !text-sm">Open live chat</Link>
          <Link href="/admin/orders" className="btn btn-primary !min-h-[42px] !py-2 !text-sm">View orders</Link>
        </div>
      </PageHead>

      <FlashBanner ok={sp.ok} info={sp.info} error={sp.error} />
      {dbError && <p role="alert" className="mb-6 rounded-2xl border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-300">Database problem: {dbError}. If it mentions a missing table, run the SQL files from supabase/migrations in the Supabase SQL Editor.</p>}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Stat icon="revenue" label="Revenue (paid orders)" value={`$${revenue.toFixed(2)}`} hint={`${paid.length} paid order${paid.length === 1 ? "" : "s"}`} tone="good" />
        <Stat icon="key" label="Active licenses" value={active.length} hint={`${l.length} in total`} />
        <Stat icon="people" label="Customers" value={customers} />
        <Stat icon="clock" label="Expiring in 7 days" value={expiring.length} tone={expiring.length ? "warn" : "neutral"} />
        <Stat icon="orders" label="Orders to check" value={review.length + awaiting.length} hint={`${review.length} need review`} tone={review.length ? "warn" : "neutral"} />
        <Stat icon="chat" label="Open tickets" value={openTickets} tone={openTickets ? "warn" : "neutral"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Paid revenue" ariaLabel="Paid revenue, last 14 days" action={<p className="text-sm text-muted">Last 14 days: <span className="font-semibold text-ink">${last14.toFixed(2)}</span></p>}>
          <div className="flex h-44 items-end gap-1.5 sm:gap-2" role="img" aria-label={`Paid revenue for each of the last 14 days. Total $${last14.toFixed(2)}.`}>
            {days.map((d) => (
              <div key={d.key} className="flex h-full flex-1 flex-col justify-end" title={`${d.label}: $${d.value.toFixed(2)}`}>
                <div className={`w-full rounded-t-md ${d.value > 0 ? "bg-accent/80" : "bg-line/60"}`} style={{ height: `${Math.max(4, Math.round((d.value / max) * 100))}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>{days[0].label}</span>
            <span>{days[6].label}</span>
            <span>{days[13].label}</span>
          </div>
        </Panel>

        <Panel title="Needs your attention">
          {attention.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted"><span className="text-accent"><Ico name="check" /></span>Nothing needs attention right now.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {attention.map((a) => (
                <li key={a.href}>
                  <Link className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg px-4 py-3 transition hover:border-accent/40" href={a.href}>
                    <span className="flex items-center gap-2"><span className="text-amber-300"><Ico name="alert" size={16} /></span>{a.text}</span>
                    {a.count !== null ? <Badge tone="warn">{a.count}</Badge> : <Badge tone="warn">To do</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="text-sm font-semibold text-accent">See all</Link>}>
          {o.length === 0 ? <EmptyState title="No orders yet" text="Orders appear here as soon as someone starts a checkout." /> : (
            <ul className="divide-y divide-line">
              {o.slice(0, 6).map((x) => (
                <li key={x.order_id} className="flex items-center gap-3 py-3">
                  <Initials text={x.customer_email} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{x.customer_email}</p>
                    <p className="text-xs text-muted">{x.plan}{x.months > 1 ? ` ×${x.months}` : ""} · ${x.amount_usd} · {fmtDateTime(x.created_at)}</p>
                  </div>
                  <OrderBadge status={x.order_status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="EA for customers" action={<Link href="/admin/downloads" className="text-sm font-semibold text-accent">Manage</Link>}>
            {product.data ? (
              <div className="space-y-2 text-sm text-muted">
                <p>Version <span className="font-semibold text-ink">{product.data.version}</span></p>
                <p className="break-all font-mono text-xs">{product.data.storage_path}</p>
                <p>Published {relDays(product.data.created_at)}</p>
              </div>
            ) : <p className="text-sm text-muted">Nothing published yet.</p>}
          </Panel>

          <Panel title="Setup check">
            <ul className="space-y-2.5 text-sm">
              {checks.map((c) => (
                <li key={c.label} className="flex items-start gap-2.5">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${c.ok ? "bg-accent/15 text-accent" : "bg-amber-400/15 text-amber-300"}`} aria-hidden="true">
                    {c.ok ? <Ico name="check" size={12} /> : <Ico name="alert" size={12} />}
                  </span>
                  <span className={c.ok ? "" : "text-amber-200"}>{c.label}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
