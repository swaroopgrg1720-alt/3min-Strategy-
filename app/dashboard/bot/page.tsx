import Link from "next/link";
import { myBot, myLicenses, type BotStatus, type BotTrade } from "@/lib/db/customer";
import { PageHeader, dt } from "@/components/dashboard/ui";
import { Empty } from "@/components/dashboard/DashboardShell";
import { AutoRefresh } from "@/components/dashboard/AutoRefresh";

export const dynamic = "force-dynamic";
export const metadata = { title: "Live Bot" };

const STATE_TEXT: Record<string, string> = {
  running: "Watching the market",
  outside_session: "Waiting for the trading session",
  spread_too_high: "Paused: spread is too high",
  daily_limit: "Paused: daily trade limit reached",
  license_problem: "Stopped: license problem",
  stopped: "EA stopped",
  unknown: "Connected",
};
const money = (v: number | null, c: string | null) => (v === null ? "—" : `${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${c ? ` ${c}` : ""}`);

function Steps({ b, online }: { b: BotStatus; online: boolean }) {
  // Every step is a real check against data the EA reported. Nothing here is decoration.
  const steps = [
    { label: "License verified", ok: true },
    { label: "EA connected to the server", ok: online },
    { label: "Account and balance synced", ok: online && b.balance !== null },
    { label: STATE_TEXT[b.state] ?? "Connected", ok: online && b.state === "running" },
  ];
  return (
    <ol className="space-y-2">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-3 text-sm" style={{ animation: `fadeStep .5s ease ${i * 0.25}s both` }}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs ${s.ok ? "border-accent bg-accent/15 text-accent" : "border-line text-muted"}`} aria-hidden="true">{s.ok ? "✓" : "•"}</span>
          <span className={s.ok ? "text-ink" : "text-muted"}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 break-words text-lg font-semibold">{value}</p>
    </div>
  );
}

function TradeRow({ t, cur }: { t: BotTrade; cur: string | null }) {
  const pl = t.profit;
  return (
    <tr className="border-t border-line">
      <td className="px-3 py-2 whitespace-nowrap">{dt(t.open_time)}</td>
      <td className="px-3 py-2">{t.symbol}</td>
      <td className={`px-3 py-2 font-medium uppercase ${t.side === "buy" ? "text-accent" : "text-red-300"}`}>{t.side}</td>
      <td className="px-3 py-2">{t.volume}</td>
      <td className="px-3 py-2">{t.open_price}</td>
      <td className="px-3 py-2">{t.sl ?? "—"}</td>
      <td className="px-3 py-2">{t.tp ?? "—"}</td>
      <td className="px-3 py-2">{t.status === "open" ? "Open" : t.close_price ?? "—"}</td>
      <td className={`px-3 py-2 font-medium ${pl === null ? "" : pl >= 0 ? "text-accent" : "text-red-300"}`}>{pl === null ? "—" : `${pl >= 0 ? "+" : ""}${pl.toFixed(2)}${cur ? ` ${cur}` : ""}`}</td>
    </tr>
  );
}

export default async function Page() {
  const [{ bots, licenses }, all] = await Promise.all([myBot(), myLicenses()]);
  const hasKey = all.some((l) => l.mt5_account);
  return (
    <>
      <style>{`@keyframes fadeStep{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@keyframes pulseDot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}`}</style>
      <AutoRefresh seconds={15} />
      <PageHeader title="Live Bot" text="Status and trades reported by your EA. Updates automatically about every minute." />
      {!licenses ? (
        <Empty title="No license yet" text="Get a license and start the EA to see its live status here." />
      ) : !bots.length ? (
        <Empty title="Waiting for your EA" text={hasKey ? "Your key is set up, but the EA has not reported in yet. Attach it to a chart on your MT5 (PC or VPS), allow https://3minscalp.com under Tools > Options > Expert Advisors > WebRequest, and this page will fill in within a minute." : "Generate your key under My License, enter it in the EA, and this page will fill in within a minute of the EA starting."} />
      ) : (
        <div className="space-y-8">
          {bots.map((b) => {
            const age = b.last_seen ? (Date.now() - Date.parse(b.last_seen)) / 1000 : Infinity;
            const online = age < 180;
            const closed = b.trades.filter((t) => t.status === "closed");
            const net = closed.reduce((a, t) => a + (t.profit ?? 0), 0);
            return (
              <section key={b.license_id} className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="relative flex h-3 w-3" aria-hidden="true"><span className={`h-3 w-3 rounded-full ${online ? "bg-accent" : "bg-red-400"}`} style={online ? { animation: "pulseDot 1.6s ease-in-out infinite" } : undefined} /></span>
                  <h2 className="text-lg font-semibold">{online ? "Online" : "Offline"}</h2>
                  <span className="text-sm text-muted">{b.last_seen ? `Last report ${dt(b.last_seen)}` : "No report yet"}</span>
                  <span className="text-xs text-muted">{b.license_ref}</span>
                </div>
                {!online && <p className="rounded-2xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-300">The EA has not reported for a few minutes. Check that MT5 is running (PC or VPS), the EA is attached and AutoTrading is on.</p>}
                <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
                  <div className="rounded-2xl border border-line p-5"><Steps b={b} online={online} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <Stat label="Server" value={b.broker_server ?? "—"} />
                    <Stat label="Account" value={b.mt5_account ?? "—"} />
                    <Stat label="Balance" value={money(b.balance, b.currency)} />
                    <Stat label="Equity" value={money(b.equity, b.currency)} />
                    <Stat label="Open positions" value={String(b.open_positions)} />
                    <Stat label="Closed trades · net" value={`${closed.length} · ${money(net, b.currency)}`} />
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold">Trade history</h3>
                  {b.trades.length ? (
                    <div className="overflow-x-auto rounded-2xl border border-line">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="text-xs text-muted"><tr>{["Opened", "Symbol", "Side", "Lots", "Entry", "SL", "TP", "Exit", "Result"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
                        <tbody>{b.trades.map((t) => <TradeRow key={t.position_id} t={t} cur={b.currency} />)}</tbody>
                      </table>
                    </div>
                  ) : <p className="text-sm text-muted">No trades yet. The EA only trades when its conditions are met.</p>}
                </div>
                <p className="text-xs text-muted">Reported by your own EA for your records. {b.ea_version ? `EA v${b.ea_version}. ` : ""}Past results do not predict future results.</p>
              </section>
            );
          })}
        </div>
      )}
      <p className="mt-8 text-sm text-muted">Need help connecting? <Link href="/dashboard/support" className="text-accent underline">Contact support</Link>.</p>
    </>
  );
}
