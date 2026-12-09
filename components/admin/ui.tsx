import Link from "next/link";

export type Flash = { ok?: string; info?: string; error?: string };
export type AdminSearch = Flash & { t?: string; q?: string; state?: string; status?: string };

export const fmtDate = (d?: string | null) => (d ? new Date(d).toISOString().slice(0, 10) : "—");
export const fmtDateTime = (d?: string | null) => (d ? new Date(d).toISOString().slice(0, 16).replace("T", " ") : "—");

/** "in 12 days", "expired 3 days ago", "today" */
export function relDays(d?: string | null): string {
  if (!d) return "";
  const days = Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);
  if (days === 0) return "today";
  return days > 0 ? `in ${days} day${days === 1 ? "" : "s"}` : `${-days} day${days === -1 ? "" : "s"} ago`;
}

/** Keeps the current filters when a button sends the admin back to this page. */
export function backTo(path: string, params: Record<string, string | undefined>) {
  const u = new URL(path, "http://local");
  for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
  return u.pathname + u.search;
}

export const field = "w-full min-h-[48px] rounded-xl border border-line bg-bg px-4 py-3 text-base outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20";
/* Button system: every admin button is at least 44px tall for touch, with one hover and press style. */
const BTN = "inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition duration-150 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50";
export const smallBtn = `${BTN} border-line bg-bg text-ink hover:border-accent/50 hover:bg-forest/30`;
export const smallPrimary = `${BTN} border-accent bg-accent text-bg hover:brightness-110`;
export const dangerBtn = `${BTN} border-red-400/40 bg-red-400/10 text-red-300 hover:bg-red-400/20`;

const TONES = {
  good: "border-accent/40 bg-accent/10 text-accent",
  warn: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  bad: "border-red-400/40 bg-red-400/10 text-red-300",
  neutral: "border-line bg-bg text-muted",
} as const;
export type Tone = keyof typeof TONES;

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}

export const licenseTone = (s: string): Tone => (s === "active" ? "good" : s === "expired" ? "warn" : "bad");

const ORDER: Record<string, { label: string; tone: Tone }> = {
  confirmed: { label: "Paid", tone: "good" },
  pending: { label: "Awaiting payment", tone: "warn" },
  payment_detected: { label: "Needs review", tone: "warn" },
  expired: { label: "Expired", tone: "neutral" },
  failed: { label: "Failed", tone: "bad" },
  refunded: { label: "Refunded", tone: "bad" },
};
export function OrderBadge({ status }: { status: string }) {
  const o = ORDER[status] ?? { label: status, tone: "neutral" as Tone };
  return <Badge tone={o.tone}>{o.label}</Badge>;
}

/** Green / grey / red notice after an action. */
export function FlashBanner({ ok, info, error }: Flash) {
  if (!ok && !info && !error) return null;
  const [tone, text] = error ? (["bad", error] as const) : ok ? (["good", ok] as const) : (["neutral", info!] as const);
  return (
    <p role={error ? "alert" : "status"} className={`mb-5 rounded-2xl border px-4 py-3 text-sm ${TONES[tone]}`}>
      {error ? <strong>Could not do that: </strong> : null}
      {text}
    </p>
  );
}

/** Page title block with an optional eyebrow line and actions on the right. */
export function PageHead({ title, text, eyebrow, children }: { title: string; text?: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div className="min-w-0">
        {eyebrow && <p className="text-sm font-medium text-accent">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}

/** Small line icons, drawn from the same 24px grid as the menu. */
const ICON_PATHS = {
  revenue: ["M4 19h16", "M7 15V11", "M12 15V6", "M17 15V9"],
  key: ["M15 7a4 4 0 1 1-3.9 4.9L4 19v-3h3v-2h2l2.1-2.1A4 4 0 0 1 15 7z"],
  people: ["M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M2.5 20a6.5 6.5 0 0 1 13 0", "M16 4.5a3.5 3.5 0 0 1 0 6.5", "M18 14a6 6 0 0 1 3.5 6"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3 2"],
  orders: ["M6 3h12l1 4H5z", "M5 7v13h14V7", "M9 11h6"],
  chat: ["M4 5h16v11H9l-5 4z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  alert: ["M12 4l9 16H3z", "M12 10v4", "M12 17.5v.5"],
  download: ["M12 4v11", "m7 11 5 5 5-5", "M5 20h14"],
} as const;
export type IconName = keyof typeof ICON_PATHS;
export function Ico({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

const VALUE_TONE: Record<Tone, string> = { good: "text-accent", warn: "text-amber-300", bad: "text-red-300", neutral: "" };
const BAR_TONE: Record<Tone, string> = { good: "bg-accent", warn: "bg-amber-400", bad: "bg-red-400", neutral: "bg-line" };

export function Stat({ label, value, hint, tone = "neutral", icon }: { label: string; value: React.ReactNode; hint?: string; tone?: Tone; icon?: IconName }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-bg2 p-4 sm:p-5">
      <span className={`absolute inset-x-0 top-0 h-0.5 ${BAR_TONE[tone]}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        {icon && <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-accent"><Ico name={icon} /></span>}
      </div>
      <p className={`mt-2 font-display text-2xl font-bold tabular-nums sm:text-3xl ${VALUE_TONE[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** A titled card used for each block on a page. */
export function Panel({ title, action, children, className = "", ariaLabel }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string; ariaLabel?: string }) {
  return (
    <section aria-label={ariaLabel ?? title} className={`rounded-2xl border border-line bg-bg2 p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Round initials for list rows. */
export function Initials({ text }: { text: string }) {
  const letter = (text || "?").trim().charAt(0).toUpperCase();
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-forest/40 text-sm font-semibold text-accent" aria-hidden="true">{letter}</span>;
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center">
      <p className="font-semibold">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{text}</p>}
    </div>
  );
}

/** Row of filter pills. Each is a plain link, so it works without JavaScript. */
export function Chips({ base, param, active, options, keep = {} }: { base: string; param: string; active: string; options: { value: string; label: string; count?: number }[]; keep?: Record<string, string | undefined> }) {
  return (
    <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist">
      {options.map((o) => {
        const on = (active || options[0].value) === o.value;
        return (
          <Link key={o.value} role="tab" aria-selected={on} href={backTo(base, { ...keep, [param]: o.value === options[0].value ? undefined : o.value })}
            className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm transition touch-manipulation ${on ? "border-accent bg-accent/10 font-semibold text-accent" : "border-line text-muted hover:border-accent/40 hover:text-ink"}`}>
            {o.label}{typeof o.count === "number" ? <span className="ml-1.5 opacity-70">{o.count}</span> : null}
          </Link>
        );
      })}
    </div>
  );
}

export function SearchBox({ action, q, placeholder, keep = {} }: { action: string; q?: string; placeholder: string; keep?: Record<string, string | undefined> }) {
  return (
    <form action={action} method="get" className="mb-4 flex gap-2">
      {Object.entries(keep).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <input name="q" defaultValue={q ?? ""} placeholder={placeholder} aria-label={placeholder} className={field} />
      <button className="btn btn-primary shrink-0 !px-5">Search</button>
    </form>
  );
}

/** Shared surfaces for list rows and cards on admin pages. */
export const itemCls = "rounded-2xl border border-line bg-bg2 p-5 transition hover:border-accent/25";
export const panelCls = "rounded-2xl border border-line bg-bg2 p-5 sm:p-6";
export const summaryCls = "cursor-pointer list-none font-semibold text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-lg";

/** Label and value pairs under a list row. */
export function Meta({ items, cols = "sm:grid-cols-4" }: { items: { label: string; value: React.ReactNode }[]; cols?: string }) {
  return (
    <dl className={`mt-5 grid grid-cols-2 gap-2.5 ${cols}`}>
      {items.map((i) => (
        <div key={i.label} className="rounded-xl border border-line bg-bg px-3.5 py-3">
          <dt className="text-xs font-medium text-muted">{i.label}</dt>
          <dd className="mt-0.5 text-sm font-medium">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Action buttons row, separated from the content above. */
export function Actions({ children }: { children: React.ReactNode }) {
  return <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">{children}</div>;
}

/* Responsive table: a real table from md up, cards below (use the cards for phones). */
export const td = "px-4 py-3.5 align-middle";
export const th = "whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-muted";
export function DataTable({ label, head, children }: { label: string; head: string[]; children: React.ReactNode }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-line bg-bg2 md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <caption className="sr-only">{label}</caption>
          <thead className="border-b border-line bg-bg/60">
            <tr>{head.map((h) => <th key={h} scope="col" className={th}>{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">{children}</tbody>
        </table>
      </div>
    </div>
  );
}
