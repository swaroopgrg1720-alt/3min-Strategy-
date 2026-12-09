import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Actions, Badge, Chips, EmptyState, FlashBanner, Initials, Meta, PageHead, backTo, field, fmtDate, fmtDateTime, itemCls, smallBtn, smallPrimary, summaryCls, type AdminSearch, type Tone } from "@/components/admin/ui";
import { deleteIndicatorAction, extendIndicatorAction, grantIndicatorAction, setIndicatorStatusAction, updateIndicatorAction } from "../actions";
import { requestNo } from "@/components/dashboard/RequestStatus";

export const metadata: Metadata = { title: "Indicator | Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<AdminSearch> }) {
  const sp = await searchParams;
  await requireAdmin();
  const { data, error } = await supabaseAdmin().from("indicator_access").select("*").order("created_at", { ascending: false }).limit(300);
  const all = (data ?? []).map((a) => ({ ...a, state: a.status === "active" && a.expires_at && Date.parse(a.expires_at) < Date.now() ? "expired" : (a.status as string) }));
  const status = ["pending", "active", "expired", "revoked", "all"].includes(sp.status ?? "") ? (sp.status as string) : "pending";
  const rows = status === "all" ? all : all.filter((a) => a.state === status);
  const count = (s: string) => all.filter((a) => a.state === s).length;
  const back = backTo("/admin/indicator", { status: status === "pending" ? undefined : status });
  const tone = (s: string): Tone => (s === "active" ? "good" : s === "pending" ? "warn" : s === "expired" ? "neutral" : "bad");
  const btn = (action: (f: FormData) => Promise<void>, id: string, label: string, extra: Record<string, string> = {}, primary = false, confirm?: string) => (
    <form action={action}><input type="hidden" name="id" value={id} /><input type="hidden" name="back" value={back} />
      {Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <SubmitButton className={primary ? smallPrimary : smallBtn} confirm={confirm}>{label}</SubmitButton></form>
  );

  return (
    <>
      <PageHead eyebrow="Product" title="TradingView indicator" text="Customers who paid for the indicator. Add their username in TradingView, then mark it as granted." />
      <FlashBanner ok={sp.ok} info={sp.info} error={sp.error ?? error?.message} />
      <Chips base="/admin/indicator" param="status" active={status} options={[
        { value: "pending", label: "To grant", count: count("pending") }, { value: "active", label: "Active", count: count("active") },
        { value: "expired", label: "Expired", count: count("expired") }, { value: "revoked", label: "Revoked", count: count("revoked") }, { value: "all", label: "All", count: all.length },
      ]} />
      {rows.length === 0 ? <EmptyState title="Nothing here" text="Paid indicator orders show up in this list." /> : (
        <ul className="space-y-4">
          {rows.map((a) => (
            <li key={a.id} className={itemCls}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Initials text={a.tv_username} />
                  <div className="min-w-0">
                    <p className="break-all font-mono text-base font-semibold text-accent">@{a.tv_username}</p>
                    <p className="break-all text-sm text-muted">{a.customer_email}</p>
                  </div>
                </div>
                <Badge tone={tone(a.state)}>{a.state[0].toUpperCase() + a.state.slice(1)}</Badge>
              </div>
              <Meta items={[
                { label: "Request", value: <span className="font-mono">{requestNo(a.id)}</span> },
                { label: "Plan", value: a.plan === "lifetime" ? "Lifetime" : `Monthly, ${a.months} month${a.months === 1 ? "" : "s"} to add` },
                { label: "Expires", value: a.plan === "lifetime" ? "Never" : fmtDate(a.expires_at) },
                { label: "Ordered", value: fmtDateTime(a.created_at) },
              ]} />
              {a.granted_at && <p className="mt-3 text-xs text-muted">Granted {fmtDate(a.granted_at)} · Order {a.order_id}</p>}
              <Actions>
                <a className={smallBtn} href={`https://www.tradingview.com/u/${encodeURIComponent(a.tv_username)}/`} target="_blank" rel="noopener noreferrer">Open TradingView profile</a>
                {a.state === "pending" && btn(grantIndicatorAction, a.id, "Mark as granted", {}, true)}
                {a.plan === "monthly" && a.state !== "revoked" && a.state !== "pending" && btn(extendIndicatorAction, a.id, "Extend 30 days")}
                {a.state === "revoked" ? btn(setIndicatorStatusAction, a.id, "Reactivate", { status: "active" }) : btn(setIndicatorStatusAction, a.id, "Revoke", { status: "revoked" }, false, "Revoke this access?")}
                {btn(deleteIndicatorAction, a.id, "Delete", {}, false, "Delete this record permanently?")}
              </Actions>
              <details className="mt-4 rounded-xl border border-line bg-bg p-4">
                <summary className={summaryCls}>Edit request</summary>
                <form action={updateIndicatorAction} className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input type="hidden" name="id" value={a.id} /><input type="hidden" name="back" value={back} />
                  <label className="text-sm font-medium text-muted">TradingView username
                    <input name="tv_username" required defaultValue={a.tv_username} maxLength={40} className={`${field} mt-1.5 font-mono`} /></label>
                  <label className="text-sm font-medium text-muted">Status
                    <select name="status" defaultValue={a.status} className={`${field} mt-1.5`}>
                      <option value="pending">Pending</option><option value="active">Approved (active)</option><option value="revoked">Rejected (removed)</option>
                    </select></label>
                  {a.plan === "monthly" ? (
                    <label className="text-sm font-medium text-muted">Expires on
                      <input type="date" name="expires_on" defaultValue={a.expires_at ? a.expires_at.slice(0, 10) : ""} className={`${field} mt-1.5`} /></label>
                  ) : <p className="text-sm text-muted sm:self-end">Lifetime access has no expiry date.</p>}
                  <div className="sm:col-span-2"><SubmitButton className={smallPrimary}>Save changes</SubmitButton></div>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
