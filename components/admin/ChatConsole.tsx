"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CANNED } from "@/lib/chat/canned";

type Assistant = "auto" | "human" | "sales" | "setup" | "accounts";
type Thread = {
  id: string; name: string | null; email: string | null; user_id: string | null; status: "open" | "closed";
  snoozed_until: string | null; closed_at: string | null; assistant: Assistant; last_message_at: string; last_message_preview: string | null;
  unread_admin: number; created_at: string;
};
type Msg = { id: string; sender: "visitor" | "agent"; body: string; created_at: string; is_auto?: boolean; assistant?: string | null };
type Note = { id: string; body: string; created_at: string };
type Bucket = "open" | "snoozed" | "closed";

const ASSIST: Record<Assistant, string> = { auto: "AI · Auto", sales: "AI · Sales", setup: "AI · Setup", accounts: "AI · Accounts", human: "Human only" };
const ASSIST_NAME: Record<string, string> = { sales: "Sales assistant", setup: "Setup assistant", accounts: "Accounts assistant" };

const isSnoozed = (t: Thread) => t.status === "open" && !!t.snoozed_until && Date.parse(t.snoozed_until) > Date.now();
const bucketOf = (t: Thread): Bucket => (t.status === "closed" ? "closed" : isSnoozed(t) ? "snoozed" : "open");
const who = (t: Pick<Thread, "name" | "email">) => t.name || t.email || "Visitor";
const initials = (s: string) => s.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "V";
const hueOf = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
const stamp = (iso: string) => new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
function ago(iso: string) {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.round(h / 24)}d`;
}

function snoozePresets(): { label: string; iso: string }[] {
  const now = new Date();
  const plus = (hours: number) => new Date(now.getTime() + hours * 3_600_000).toISOString();
  const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1); tomorrow.setHours(9, 0, 0, 0);
  return [
    { label: "For 1 hour", iso: plus(1) },
    { label: "For 4 hours", iso: plus(4) },
    { label: "Tomorrow, 9:00", iso: tomorrow.toISOString() },
    { label: "For 1 week", iso: plus(24 * 7) },
  ];
}

function Chip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "blue" | "accent" }) {
  const cls = { neutral: "border-line text-muted", blue: "border-blue/40 bg-blue/10 text-blue", accent: "border-accent/40 bg-accent/10 text-accent" }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{children}</span>;
}

function Avatar({ seed, size = 44 }: { seed: string; size?: number }) {
  const h = hueOf(seed);
  return (
    <span style={{ width: size, height: size, background: `linear-gradient(135deg, hsl(${h} 65% 58%), hsl(${(h + 45) % 360} 70% 42%))` }}
      className="flex shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-white/95" aria-hidden="true">
      {initials(seed)}
    </span>
  );
}

const fieldBtn = "inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 text-[13px] font-semibold text-ink transition-colors hover:border-accent/50 active:bg-forest/40";

export function ChatConsole({ initialId }: { initialId?: string }) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Bucket>("open");
  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState<string | null>(initialId ?? null);
  const [detail, setDetail] = useState<{ thread: Thread; messages: Msg[]; notes: Note[] } | null>(null);
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    const r = await fetch("/api/admin/chat", { cache: "no-store" });
    if (!r.ok) return;
    const j = (await r.json()) as { threads?: Thread[] };
    setThreads(j.threads ?? []);
    setLoaded(true);
  }, []);

  const loadThread = useCallback(async (id: string) => {
    const r = await fetch(`/api/admin/chat/${id}`, { cache: "no-store" });
    if (!r.ok) return;
    const j = (await r.json()) as { thread: Thread; messages: Msg[]; notes: Note[] };
    setDetail({ thread: j.thread, messages: j.messages ?? [], notes: j.notes ?? [] });
  }, []);

  useEffect(() => {
    void loadList();
    const id = window.setInterval(() => { if (!document.hidden) void loadList(); }, 10_000);
    return () => window.clearInterval(id);
  }, [loadList]);

  useEffect(() => {
    if (!activeId) { setDetail(null); return; }
    void loadThread(activeId);
    const id = window.setInterval(() => { if (!document.hidden) void loadThread(activeId); }, 5_000);
    return () => window.clearInterval(id);
  }, [activeId, loadThread]);

  const timeline = useMemo(() => {
    if (!detail) return [];
    const items = [
      ...detail.messages.map((m) => ({ kind: "msg" as const, at: m.created_at, m })),
      ...detail.notes.map((n) => ({ kind: "note" as const, at: n.created_at, n })),
    ];
    return items.sort((a, b) => a.at.localeCompare(b.at));
  }, [detail]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight });
  }, [timeline.length, activeId]);

  const counts = useMemo(() => {
    const c: Record<Bucket, number> = { open: 0, snoozed: 0, closed: 0 };
    for (const t of threads) c[bucketOf(t)] += 1;
    return c;
  }, [threads]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return threads.filter((t) => bucketOf(t) === tab && (!needle || `${t.name ?? ""} ${t.email ?? ""} ${t.last_message_preview ?? ""}`.toLowerCase().includes(needle)));
  }, [threads, tab, q]);

  const active = detail && detail.thread.id === activeId ? detail.thread : null;

  async function patch(body: Record<string, unknown>) {
    if (!activeId) return;
    setError("");
    const r = await fetch(`/api/admin/chat/${activeId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as { error?: string };
    if (!r.ok) { setError(j.error ?? "Could not update the conversation."); return; }
    await Promise.all([loadList(), loadThread(activeId)]);
  }

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending || !activeId) return;
    setSending(true); setError("");
    const r = await fetch(`/api/admin/chat/${activeId}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body, kind: mode === "note" ? "note" : "reply" }),
    });
    const j = (await r.json().catch(() => ({}))) as { error?: string };
    setSending(false);
    if (!r.ok) { setError(j.error ?? "Could not send."); return; }
    setText("");
    await Promise.all([loadList(), loadThread(activeId)]);
  }

  return (
    <div className="grid overflow-hidden rounded-[28px] border border-line bg-bg2 shadow-soft lg:h-[calc(100dvh-12rem)] lg:min-h-[560px] lg:grid-cols-[330px_minmax(0,1fr)] xl:grid-cols-[330px_minmax(0,1fr)_300px]">

      {/* Inbox */}
      <aside className={`${activeId ? "hidden lg:flex" : "flex"} min-h-0 flex-col border-line lg:border-r`}>
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Inbox</h2>
            <span className="text-[12px] text-muted">{loaded ? `${threads.length} total` : "Loading"}</span>
          </div>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or message"
            className="min-h-[40px] w-full rounded-xl border border-line bg-bg px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none" />
          <div role="tablist" aria-label="Conversation status" className="grid grid-cols-3 gap-1 rounded-full bg-bg p-1">
            {(["open", "snoozed", "closed"] as Bucket[]).map((b) => (
              <button key={b} role="tab" aria-selected={tab === b} type="button" onClick={() => setTab(b)}
                className={`min-h-[36px] rounded-full text-[13px] font-semibold capitalize transition-colors ${tab === b ? "bg-accent text-bg" : "text-muted hover:text-ink"}`}>
                {b} <span className="opacity-70">{counts[b]}</span>
              </button>
            ))}
          </div>
        </div>
        <ul className="chat-scroll min-h-0 flex-1 overflow-y-auto">
          {!loaded && <li className="p-8 text-center text-sm text-muted">Loading conversations…</li>}
          {loaded && list.length === 0 && <li className="p-10 text-center text-sm text-muted">No {tab} conversations{q ? " match your search" : ""}.</li>}
          {list.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => setActiveId(t.id)} aria-current={activeId === t.id ? "true" : undefined}
                className={`flex w-full gap-3 border-b border-line/70 px-4 py-3.5 text-left transition-colors ${activeId === t.id ? "bg-forest/35" : "hover:bg-bg/60 active:bg-forest/30"}`}>
                <Avatar seed={who(t)} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className={`truncate text-[15px] ${t.unread_admin ? "font-bold text-ink" : "font-semibold text-ink/90"}`}>{who(t)}</span>
                    <span className="shrink-0 text-[12px] text-muted">{ago(t.last_message_at)}</span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-[13.5px] text-muted">{t.last_message_preview ?? ""}</span>
                    {t.unread_admin > 0 && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-bg">{t.unread_admin}</span>}
                  </span>
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    {t.assistant !== "human" && <Chip tone="blue">{ASSIST[t.assistant]}</Chip>}
                    {isSnoozed(t) && <Chip>Snoozed until {clock(t.snoozed_until!)}</Chip>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Conversation */}
      <section className={`${activeId ? "flex" : "hidden lg:flex"} min-h-0 min-w-0 flex-col`}>
        {!active ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center">
            <p className="font-display text-lg font-semibold">Select a conversation</p>
            <p className="max-w-xs text-sm text-muted">Read messages, reply, add internal notes, snooze or close a conversation.</p>
          </div>
        ) : (
          <>
            <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
              <button type="button" aria-label="Back to inbox" onClick={() => setActiveId(null)} className="flex h-10 w-10 items-center justify-center rounded-full text-ink active:bg-forest/40 lg:hidden">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <Avatar seed={who(active)} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[16px] font-semibold leading-tight">{who(active)}</p>
                <p className="truncate text-[12.5px] text-muted">{active.email ?? "No email yet"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <details className="relative">
                  <summary className={`${fieldBtn} cursor-pointer list-none`}>
                    {isSnoozed(active) ? `Snoozed · ${clock(active.snoozed_until!)}` : "Snooze"}
                  </summary>
                  <div className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-2xl border border-line bg-bg2 p-1.5 shadow-soft">
                    {snoozePresets().map((p) => (
                      <button key={p.label} type="button" onClick={(e) => { const d = e.currentTarget.closest("details"); if (d) d.open = false; void patch({ snoozed_until: p.iso }); }}
                        className="flex w-full rounded-xl px-3 py-2.5 text-left text-[14px] text-ink hover:bg-forest/40">{p.label}</button>
                    ))}
                    {isSnoozed(active) && (
                      <button type="button" onClick={(e) => { const d = e.currentTarget.closest("details"); if (d) d.open = false; void patch({ snoozed_until: null }); }}
                        className="flex w-full rounded-xl px-3 py-2.5 text-left text-[14px] text-accent hover:bg-forest/40">Wake up now</button>
                    )}
                  </div>
                </details>
                {active.status === "closed" ? (
                  <button type="button" onClick={() => void patch({ status: "open" })} className={fieldBtn}>Reopen</button>
                ) : (
                  <button type="button" onClick={() => void patch({ status: "closed" })} className={fieldBtn}>Close</button>
                )}
              </div>
            </header>

            <div className="flex flex-wrap items-center gap-2 border-b border-line bg-bg/40 px-4 py-2 text-[13px] text-muted sm:px-5">
              <label htmlFor="assistant" className="font-medium">Handled by</label>
              <select id="assistant" value={active.assistant} onChange={(e) => void patch({ assistant: e.target.value })}
                className="min-h-[34px] rounded-lg border border-line bg-bg px-2.5 text-[13px] font-semibold text-ink focus:border-accent focus:outline-none">
                {(Object.keys(ASSIST) as Assistant[]).map((k) => <option key={k} value={k}>{ASSIST[k]}</option>)}
              </select>
              {active.status === "closed" && <Chip>Closed {active.closed_at ? stamp(active.closed_at) : ""}</Chip>}
            </div>

            <div ref={scroller} className="chat-scroll min-h-0 flex-1 space-y-3 overflow-y-auto bg-bg/30 px-4 py-5 sm:px-6">
              {timeline.length === 0 && <p className="pt-10 text-center text-sm text-muted">No messages yet.</p>}
              {timeline.map((it) => {
                if (it.kind === "note") {
                  return (
                    <div key={`n-${it.n.id}`} className="mx-auto max-w-[85%] rounded-2xl border border-dashed border-blue/40 bg-blue/5 px-4 py-3 text-center">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-blue">Internal note · {stamp(it.n.created_at)}</p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-[14px] leading-relaxed text-ink/90">{it.n.body}</p>
                    </div>
                  );
                }
                const m = it.m;
                const mine = m.sender === "agent";
                const ai = mine && m.is_auto;
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className={`flex max-w-[82%] flex-col ${mine ? "items-end" : "items-start"}`}>
                      <div className={`whitespace-pre-wrap break-words rounded-[18px] px-4 py-2.5 text-[15px] leading-[1.5] ${
                        mine ? (ai ? "border border-blue/35 bg-blue/10 text-ink" : "bg-accent text-bg") : "border border-line bg-bg2 text-ink"}`}>
                        {m.body}
                      </div>
                      <span className="mt-1 px-1 text-[11.5px] text-muted">
                        {ai ? `${ASSIST_NAME[m.assistant ?? ""] ?? "AI assistant"} · ` : mine ? "Team · " : "Visitor · "}{clock(m.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={submit} className="shrink-0 border-t border-line bg-bg2 p-3 sm:p-4">
              <div className="mb-2 flex items-center gap-1 text-[13px]" role="tablist" aria-label="Message type">
                {(["reply", "note"] as const).map((k) => (
                  <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)}
                    className={`rounded-full px-3 py-1.5 font-semibold transition-colors ${mode === k ? (k === "note" ? "bg-blue/15 text-blue" : "bg-forest/50 text-accent") : "text-muted hover:text-ink"}`}>
                    {k === "reply" ? "Reply" : "Internal note"}
                  </button>
                ))}
                <span className="ml-auto hidden text-[12px] text-muted sm:inline">Ctrl or ⌘ + Enter to send</span>
              </div>
              {mode === "reply" && (
                <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
                  {CANNED.map((c) => (
                    <button key={c.label} type="button" onClick={() => setText(c.text)}
                      className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-muted transition-colors hover:border-accent/50 hover:text-ink">{c.label}</button>
                  ))}
                </div>
              )}
              <div className={`flex items-end gap-2 rounded-2xl border bg-bg p-2 transition-colors ${mode === "note" ? "border-dashed border-blue/50" : "border-line focus-within:border-accent/60"}`}>
                <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000}
                  aria-label={mode === "note" ? "Internal note" : "Reply to the visitor"}
                  placeholder={mode === "note" ? "Write a note only your team can see" : "Write a reply to the visitor"}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void submit(); } }}
                  className="min-h-[44px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-[1.45] text-ink placeholder:text-muted/70 focus:outline-none" />
                <button type="submit" disabled={!text.trim() || sending}
                  className="btn btn-primary !min-h-[42px] !px-5 !py-2 text-sm disabled:opacity-40">
                  {sending ? "Sending…" : mode === "note" ? "Add note" : "Send"}
                </button>
              </div>
              {error && <p role="alert" className="mt-2 px-1 text-[13px] text-red-300">{error}</p>}
            </form>
          </>
        )}
      </section>

      {/* Customer details */}
      {active && (
        <aside className="hidden min-h-0 flex-col overflow-y-auto border-l border-line p-5 xl:flex">
          <div className="flex flex-col items-center text-center">
            <Avatar seed={who(active)} size={64} />
            <p className="mt-3 font-display text-lg font-semibold">{who(active)}</p>
            <p className="break-all text-[13px] text-muted">{active.email ?? "No email yet"}</p>
          </div>
          <dl className="mt-6 divide-y divide-line rounded-2xl border border-line text-[14px]">
            <div className="flex items-center justify-between gap-3 px-4 py-3"><dt className="text-muted">Account</dt><dd className="font-medium">{active.user_id ? "Signed in" : "Guest"}</dd></div>
            <div className="flex items-center justify-between gap-3 px-4 py-3"><dt className="text-muted">Started</dt><dd className="text-right font-medium">{stamp(active.created_at)}</dd></div>
            <div className="flex items-center justify-between gap-3 px-4 py-3"><dt className="text-muted">Status</dt><dd className="font-medium capitalize">{bucketOf(active)}</dd></div>
            <div className="flex items-center justify-between gap-3 px-4 py-3"><dt className="text-muted">Handled by</dt><dd className="font-medium">{ASSIST[active.assistant]}</dd></div>
            <div className="flex items-center justify-between gap-3 px-4 py-3"><dt className="text-muted">Messages</dt><dd className="font-medium">{detail?.messages.length ?? 0}</dd></div>
          </dl>
          <p className="mt-6 text-[12.5px] leading-relaxed text-muted">Internal notes and the handled-by setting are only visible to your team. Visitors never see them.</p>
        </aside>
      )}
    </div>
  );
}
