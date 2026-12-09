"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fillMacro, type Macro } from "@/lib/chat/macros";

type Assistant = "auto" | "human" | "sales" | "setup" | "accounts";
type Thread = {
  id: string; name: string | null; email: string | null; user_id: string | null; subject: string | null; status: "open" | "closed";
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
const stamp = (iso: string) => new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const dayLabel = (iso: string) => {
  const d = new Date(iso), n = new Date();
  if (d.toDateString() === n.toDateString()) return "Today";
  const y = new Date(n.getTime() - 86_400_000);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
};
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
    { label: "Until tomorrow, 9:00", iso: tomorrow.toISOString() },
    { label: "For 1 week", iso: plus(24 * 7) },
  ];
}

/* Shared control styles. Every control is at least 40px tall, with one hover, press and focus style. */
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50";
const ghost = `inline-flex min-h-[40px] touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-line bg-bg px-3.5 text-[13.5px] font-semibold text-ink transition-colors duration-150 hover:border-accent/50 hover:bg-forest/30 active:scale-[0.98] disabled:opacity-40 ${FOCUS}`;
const primary = `inline-flex min-h-[40px] touch-manipulation items-center justify-center gap-1.5 rounded-xl bg-accent px-4 text-[13.5px] font-semibold text-bg transition duration-150 hover:brightness-110 active:scale-[0.98] disabled:opacity-40 ${FOCUS}`;
const menuItem = `flex min-h-[44px] w-full touch-manipulation items-center rounded-lg px-3 text-left text-[14px] text-ink transition-colors hover:bg-forest/40 active:bg-forest/50 ${FOCUS}`;
const field = `min-h-[40px] rounded-xl border border-line bg-bg px-3 text-[14px] text-ink transition-colors focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20`;

function Chip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "accent" | "warn" }) {
  const cls = { neutral: "border-line text-muted", accent: "border-accent/30 bg-accent/10 text-accent", warn: "border-amber-400/30 bg-amber-400/10 text-amber-300" }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[12px] font-medium ${cls}`}>{children}</span>;
}

function Avatar({ seed, size = 40, online = false }: { seed: string; size?: number; online?: boolean }) {
  return (
    <span className="relative shrink-0">
      <span style={{ width: size, height: size }}
        className="flex items-center justify-center rounded-full border border-line bg-bg font-display text-[13px] font-semibold text-ink" aria-hidden="true">
        {initials(seed)}
      </span>
      {online && <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg2 bg-accent" aria-hidden="true" />}
    </span>
  );
}

function Icon({ d, size = 18 }: { d: string[]; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.map((p) => <path key={p} d={p} />)}
    </svg>
  );
}
const I = {
  search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", "M20 20l-3.5-3.5"],
  back: ["M15 5l-7 7 7 7"],
  send: ["M4 12l16-8-6 16-2-7z"],
  more: ["M5 12h.01", "M12 12h.01", "M19 12h.01"],
  note: ["M5 4h14v12H9l-4 4z"],
  macro: ["M4 6h16", "M4 12h10", "M4 18h7"],
  lock: ["M6 11h12v9H6z", "M9 11V8a3 3 0 0 1 6 0v3"],
};

export function ChatConsole({ initialId }: { initialId?: string }) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Bucket>("open");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [onlyAi, setOnlyAi] = useState(false);
  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState<string | null>(initialId ?? null);
  const [detail, setDetail] = useState<{ thread: Thread; messages: Msg[]; notes: Note[] } | null>(null);
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState(false);
  const [draftSubject, setDraftSubject] = useState("");
  const [sheet, setSheet] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const [macros, setMacros] = useState<Macro[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [macroQ, setMacroQ] = useState("");

  const loadMacros = useCallback(async () => {
    const r = await fetch("/api/admin/macros", { cache: "no-store" });
    if (!r.ok) return;
    const j = (await r.json()) as { macros?: Macro[] };
    setMacros(j.macros ?? []);
  }, []);
  useEffect(() => { void loadMacros(); }, [loadMacros]);
  useEffect(() => { if (pickerOpen) void loadMacros(); }, [pickerOpen, loadMacros]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  }, []);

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

  useEffect(() => { setEditing(false); setError(""); setSheet(false); }, [activeId]);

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
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [timeline.length, activeId]);

  const counts = useMemo(() => {
    const c: Record<Bucket, number> = { open: 0, snoozed: 0, closed: 0 };
    for (const t of threads) c[bucketOf(t)] += 1;
    return c;
  }, [threads]);
  const unreadTotal = useMemo(() => threads.filter((t) => t.unread_admin > 0).length, [threads]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return threads.filter((t) => {
      if (bucketOf(t) !== tab) return false;
      if (onlyUnread && !(t.unread_admin > 0)) return false;
      if (onlyAi && t.assistant === "human") return false;
      if (!needle) return true;
      return `${t.name ?? ""} ${t.email ?? ""} ${t.subject ?? ""} ${t.last_message_preview ?? ""}`.toLowerCase().includes(needle);
    });
  }, [threads, tab, q, onlyUnread, onlyAi]);

  const active = detail && detail.thread.id === activeId ? detail.thread : null;

  // Other conversations from the same visitor (same email, or same signed-in account).
  const others = useMemo(() => {
    if (!active) return [] as Thread[];
    return threads.filter((t) => t.id !== active.id && ((active.email && t.email === active.email) || (active.user_id && t.user_id === active.user_id)));
  }, [threads, active]);

  async function patch(body: Record<string, unknown>, done?: string) {
    if (!activeId) return;
    setError("");
    const r = await fetch(`/api/admin/chat/${activeId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as { error?: string };
    if (!r.ok) { setError(j.error ?? "Could not update the conversation."); return; }
    if (done) flash(done);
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
    flash(mode === "note" ? "Note saved" : "Reply sent");
    await Promise.all([loadList(), loadThread(activeId)]);
  }

  async function remove() {
    if (!activeId || !window.confirm("Delete this conversation and all its messages and notes? This cannot be undone.")) return;
    const r = await fetch(`/api/admin/chat/${activeId}`, { method: "DELETE" });
    if (!r.ok) { setError("Could not delete the conversation."); return; }
    setActiveId(null); setDetail(null);
    flash("Conversation deleted");
    await loadList();
  }

  /** Puts a macro into the reply box, with the visitor's name and email filled in. */
  function insertMacro(m: Macro) {
    const filled = active ? fillMacro(m.body, active) : m.body;
    setText((cur) => (cur.trim() ? `${cur}\n${filled}` : filled));
    setPickerOpen(false); setMacroQ(""); setMode("reply");
    replyRef.current?.focus();
  }

  const filteredMacros = useMemo(() => {
    const n = macroQ.trim().toLowerCase();
    return macros.filter((m) => !n || `${m.title} ${m.category} ${m.body}`.toLowerCase().includes(n));
  }, [macros, macroQ]);

  // Keyboard: / search, j/k move, r reply, n note, e close or reopen, Esc back.
  const move = useCallback((dir: 1 | -1) => {
    if (list.length === 0) return;
    const i = list.findIndex((t) => t.id === activeId);
    const next = list[Math.min(list.length - 1, Math.max(0, i === -1 ? 0 : i + dir))];
    if (next) setActiveId(next.id);
  }, [list, activeId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement;
      const typing = el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
      if (typing) { if (e.key === "Escape") el.blur(); return; }
      if (e.key === "/") { e.preventDefault(); searchRef.current?.focus(); }
      else if (e.key === "j") move(1);
      else if (e.key === "k") move(-1);
      else if (e.key === "r" && activeId) { e.preventDefault(); setMode("reply"); replyRef.current?.focus(); }
      else if (e.key === "n" && activeId) { e.preventDefault(); setMode("note"); replyRef.current?.focus(); }
      else if (e.key === "e" && active) void patch({ status: active.status === "closed" ? "open" : "closed" }, active.status === "closed" ? "Conversation reopened" : "Conversation closed");
      else if (e.key === "Escape") { setSheet(false); setActiveId(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // patch is recreated each render; the effect is cheap to rebind.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [move, activeId, active]);

  const toggleStatus = () => active && void patch({ status: active.status === "closed" ? "open" : "closed" }, active.status === "closed" ? "Conversation reopened" : "Conversation closed");

  return (
    <div className="relative grid h-[calc(100dvh-9.5rem)] min-h-[560px] overflow-hidden rounded-2xl border border-line bg-bg2 shadow-lg shadow-black/20 lg:h-[calc(100dvh-11rem)] lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_280px]">

      {/* Inbox */}
      <aside className={`${activeId ? "hidden lg:flex" : "flex"} min-h-0 flex-col border-line lg:border-r`}>
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Conversations</h2>
            <span className="text-[12.5px] text-muted">{loaded ? `${threads.length} total` : "Loading"}</span>
          </div>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon d={I.search} size={16} /></span>
            <input ref={searchRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or subject"
              aria-label="Search conversations"
              className="min-h-[40px] w-full rounded-xl border border-line bg-bg pl-9 pr-3 text-[14.5px] text-ink placeholder:text-muted/70 transition-colors focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20" />
          </div>
          <div role="tablist" aria-label="Conversation status" className="grid grid-cols-3 gap-1 rounded-xl bg-bg p-1">
            {(["open", "snoozed", "closed"] as Bucket[]).map((b) => (
              <button key={b} role="tab" aria-selected={tab === b} type="button" onClick={() => setTab(b)}
                className={`min-h-[36px] touch-manipulation rounded-lg text-[13px] font-semibold capitalize transition-colors ${FOCUS} ${tab === b ? "bg-forest/60 text-accent" : "text-muted hover:text-ink"}`}>
                {b} <span className="ml-0.5 opacity-70">{counts[b]}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={onlyUnread} onClick={() => setOnlyUnread((v) => !v)}
              className={`min-h-[34px] touch-manipulation rounded-full border px-3 text-[13px] font-medium transition-colors ${FOCUS} ${onlyUnread ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-muted hover:text-ink"}`}>
              Unread{unreadTotal > 0 ? ` · ${unreadTotal}` : ""}
            </button>
            <button type="button" aria-pressed={onlyAi} onClick={() => setOnlyAi((v) => !v)}
              className={`min-h-[34px] touch-manipulation rounded-full border px-3 text-[13px] font-medium transition-colors ${FOCUS} ${onlyAi ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-muted hover:text-ink"}`}>
              AI handling
            </button>
          </div>
        </div>

        <ul className="chat-scroll min-h-0 flex-1 overflow-y-auto" aria-label="Conversations">
          {!loaded && <li className="space-y-3 p-4" aria-hidden="true">{[0, 1, 2].map((n) => <div key={n} className="flex gap-3"><div className="h-10 w-10 rounded-full bg-line/50" /><div className="flex-1 space-y-2 pt-1"><div className="h-3 w-2/3 rounded bg-line/50" /><div className="h-3 w-5/6 rounded bg-line/30" /></div></div>)}</li>}
          {loaded && list.length === 0 && (
            <li className="p-10 text-center">
              <p className="text-[15px] font-semibold">Nothing here</p>
              <p className="mt-1 text-sm text-muted">No {tab} conversations{q || onlyUnread || onlyAi ? " match these filters" : ""}.</p>
            </li>
          )}
          {list.map((t) => {
            const selected = activeId === t.id;
            return (
              <li key={t.id}>
                <button type="button" onClick={() => setActiveId(t.id)} aria-current={selected ? "true" : undefined}
                  className={`relative flex w-full touch-manipulation gap-3 border-b border-line/70 px-4 py-3.5 text-left transition-colors duration-150 ${FOCUS} ${selected ? "bg-forest/35" : "hover:bg-bg/60 active:bg-forest/30"}`}>
                  {selected && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-accent" aria-hidden="true" />}
                  <Avatar seed={who(t)} online={t.unread_admin > 0} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className={`truncate text-[15px] ${t.unread_admin ? "font-semibold text-ink" : "font-medium text-ink/90"}`}>{who(t)}</span>
                      <span className="shrink-0 text-[12px] text-muted">{ago(t.last_message_at)}</span>
                    </span>
                    {t.subject && <span className="mt-0.5 block truncate text-[13.5px] text-ink/80">{t.subject}</span>}
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[13.5px] text-muted">{t.last_message_preview ?? "No messages yet"}</span>
                      {t.unread_admin > 0 && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-bg">{t.unread_admin}</span>}
                    </span>
                    {(t.assistant !== "human" || isSnoozed(t)) && (
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {t.assistant !== "human" && <Chip>{ASSIST[t.assistant]}</Chip>}
                        {isSnoozed(t) && <Chip tone="warn">Snoozed until {clock(t.snoozed_until!)}</Chip>}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="hidden border-t border-line px-4 py-2.5 text-[12px] text-muted lg:block"><kbd className="font-semibold">j</kbd>/<kbd className="font-semibold">k</kbd> move · <kbd className="font-semibold">r</kbd> reply · <kbd className="font-semibold">n</kbd> note · <kbd className="font-semibold">e</kbd> close · <kbd className="font-semibold">/</kbd> search</p>
      </aside>

      {/* Conversation */}
      <section className={`${activeId ? "flex" : "hidden lg:flex"} min-h-0 min-w-0 flex-col`}>
        {!active ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line text-muted"><Icon d={I.note} size={22} /></span>
            <p className="text-[16px] font-semibold">Select a conversation</p>
            <p className="max-w-xs text-sm leading-relaxed text-muted">Reply, add an internal note, snooze or close. Visitors see your replies straight away.</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <header className="border-b border-line bg-bg2/95 px-3 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <button type="button" aria-label="Back to conversations" onClick={() => setActiveId(null)}
                  className={`flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-xl text-ink transition-colors active:bg-forest/40 lg:hidden ${FOCUS}`}>
                  <Icon d={I.back} size={20} />
                </button>
                <Avatar seed={who(active)} size={38} />
                <div className="min-w-0 flex-1">
                  {editing ? (
                    <form onSubmit={(e) => { e.preventDefault(); setEditing(false); void patch({ subject: draftSubject.trim() }, "Subject saved"); }} className="flex gap-2">
                      <input autoFocus value={draftSubject} maxLength={120} onChange={(e) => setDraftSubject(e.target.value)} aria-label="Conversation subject"
                        className={`${field} min-w-0 flex-1 font-semibold`} />
                      <button className={ghost} type="submit">Save</button>
                      <button className={ghost} type="button" onClick={() => setEditing(false)}>Cancel</button>
                    </form>
                  ) : (
                    <button type="button" onClick={() => { setDraftSubject(active.subject ?? ""); setEditing(true); }}
                      className={`block max-w-full truncate rounded text-left text-[15.5px] font-semibold leading-tight hover:text-accent ${FOCUS}`} title="Rename conversation">
                      {active.subject || `Conversation with ${who(active)}`}
                    </button>
                  )}
                  <p className="truncate text-[12.5px] text-muted">{who(active)}{active.email ? ` · ${active.email}` : ""}</p>
                </div>

                {/* Desktop actions */}
                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                  <details className="relative">
                    <summary className={`${ghost} cursor-pointer list-none`}>{isSnoozed(active) ? `Snoozed` : "Snooze"}</summary>
                    <div className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-bg2 p-1.5 shadow-lg shadow-black/30">
                      {snoozePresets().map((p) => (
                        <button key={p.label} type="button" onClick={(e) => { closeDetails(e); void patch({ snoozed_until: p.iso }, `Snoozed ${p.label.toLowerCase()}`); }} className={menuItem}>{p.label}</button>
                      ))}
                      {isSnoozed(active) && <button type="button" onClick={(e) => { closeDetails(e); void patch({ snoozed_until: null }, "Woken up"); }} className={`${menuItem} text-accent`}>Wake up now</button>}
                    </div>
                  </details>
                  <button type="button" onClick={toggleStatus} className={active.status === "closed" ? ghost : primary}>{active.status === "closed" ? "Reopen" : "Close"}</button>
                  <details className="relative">
                    <summary className={`${ghost} cursor-pointer list-none`} aria-label="More actions"><Icon d={I.more} size={18} /></summary>
                    <div className="absolute right-0 z-30 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-bg2 p-1.5 shadow-lg shadow-black/30">
                      <button type="button" onClick={(e) => { closeDetails(e); void patch({ mark_unread: true }, "Marked as unread"); }} className={menuItem}>Mark as unread</button>
                      {active.email && <button type="button" onClick={(e) => { closeDetails(e); void navigator.clipboard?.writeText(active.email!); flash("Email copied"); }} className={menuItem}>Copy visitor email</button>}
                      <button type="button" onClick={(e) => { closeDetails(e); void remove(); }} className={`${menuItem} text-red-300`}>Delete conversation</button>
                    </div>
                  </details>
                </div>

                {/* Phone: one button opens the actions sheet */}
                <button type="button" onClick={() => setSheet(true)} aria-label="Conversation actions" aria-haspopup="dialog"
                  className={`flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-xl border border-line text-ink transition-colors active:bg-forest/40 sm:hidden ${FOCUS}`}>
                  <Icon d={I.more} size={18} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                <label htmlFor="assistant" className="text-muted">Handled by</label>
                <select id="assistant" value={active.assistant} onChange={(e) => void patch({ assistant: e.target.value }, "Handling updated")}
                  className={`${field} font-semibold`}>
                  {(Object.keys(ASSIST) as Assistant[]).map((k) => <option key={k} value={k}>{ASSIST[k]}</option>)}
                </select>
                {active.status === "closed" && <Chip>Closed {active.closed_at ? stamp(active.closed_at) : ""}</Chip>}
                {isSnoozed(active) && <Chip tone="warn">Snoozed until {stamp(active.snoozed_until!)}</Chip>}
                <span role="status" aria-live="polite" className={`ml-auto text-[13px] font-medium text-accent transition-opacity duration-300 ${toast ? "opacity-100" : "opacity-0"}`}>{toast}</span>
              </div>
            </header>

            {/* Messages */}
            <div ref={scroller} className="chat-scroll min-h-0 flex-1 overflow-y-auto bg-bg px-3 py-4 sm:px-6 sm:py-6">
              <div className="mx-auto flex max-w-3xl flex-col">
                {timeline.length === 0 && <p className="pt-10 text-center text-sm text-muted">No messages yet. Reply below to start the conversation.</p>}
                {timeline.map((it, i) => {
                  const prev = timeline[i - 1];
                  const newDay = !prev || dayLabel(prev.at) !== dayLabel(it.at);
                  return (
                    <div key={it.kind === "note" ? `n-${it.n.id}` : it.m.id}>
                      {newDay && (
                        <div className="my-5 flex items-center gap-3 text-[12px] font-medium text-muted">
                          <span className="h-px flex-1 bg-line" />{dayLabel(it.at)}<span className="h-px flex-1 bg-line" />
                        </div>
                      )}
                      {it.kind === "note" ? (
                        <div className="my-3 rounded-xl border border-line bg-bg2 px-4 py-3">
                          <p className="flex items-center gap-1.5 text-[12px] font-medium text-muted"><Icon d={I.lock} size={13} />Internal note · {clock(it.n.created_at)}</p>
                          <p className="mt-1.5 whitespace-pre-wrap break-words text-[14.5px] leading-relaxed text-ink/90">{it.n.body}</p>
                        </div>
                      ) : (
                        <MessageRow m={it.m} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Composer */}
            <form onSubmit={submit} className="shrink-0 border-t border-line bg-bg2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <div role="tablist" aria-label="Message type" className="inline-flex rounded-xl bg-bg p-1">
                  {(["reply", "note"] as const).map((k) => (
                    <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)}
                      className={`min-h-[32px] touch-manipulation rounded-lg px-3 text-[13px] font-semibold transition-colors ${FOCUS} ${mode === k ? "bg-forest/60 text-accent" : "text-muted hover:text-ink"}`}>
                      {k === "reply" ? "Reply" : "Internal note"}
                    </button>
                  ))}
                </div>
                {mode === "reply" && (
                  <button type="button" onClick={() => setPickerOpen((v) => !v)} aria-expanded={pickerOpen}
                    className={`${ghost} ml-auto min-h-[36px] px-3 text-[13px]`}>
                    <Icon d={I.macro} size={15} />Macros
                  </button>
                )}
              </div>

              {mode === "reply" && pickerOpen && (
                <div className="relative mb-2.5">
                  <div className="absolute bottom-0 left-0 right-0 z-30 overflow-hidden rounded-2xl border border-line bg-bg2 shadow-lg shadow-black/30">
                    <div className="flex items-center gap-2 border-b border-line p-2">
                      <input autoFocus value={macroQ} onChange={(e) => setMacroQ(e.target.value)} placeholder="Search macros" aria-label="Search macros"
                        onKeyDown={(e) => { if (e.key === "Escape") setPickerOpen(false); }}
                        className={`${field} min-w-0 flex-1`} />
                      <a href="/admin/settings" className="shrink-0 px-2 text-[13px] font-semibold text-accent hover:underline">Manage</a>
                    </div>
                    <ul className="chat-scroll max-h-64 overflow-y-auto p-1.5">
                      {filteredMacros.length === 0 && (
                        <li className="p-4 text-center text-[13px] text-muted">
                          {macros.length === 0 ? <>No macros yet. <a href="/admin/settings" className="font-semibold text-accent hover:underline">Add them in Settings</a>.</> : "No macros match your search."}
                        </li>
                      )}
                      {filteredMacros.map((m) => (
                        <li key={m.id}>
                          <button type="button" onClick={() => insertMacro(m)} className={`${menuItem} flex-col items-stretch py-2.5`}>
                            <span className="flex items-center justify-between gap-2"><span className="text-[14px] font-semibold text-ink">{m.title}</span><span className="text-[12px] text-muted">{m.category}</span></span>
                            <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted">{m.body}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className={`flex items-end gap-2 rounded-2xl border bg-bg p-2 transition-colors ${mode === "note" ? "border-line bg-bg2" : "border-line focus-within:border-accent/60"}`}>
                <textarea ref={replyRef} value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000}
                  aria-label={mode === "note" ? "Internal note" : "Reply to the visitor"}
                  placeholder={mode === "note" ? "Only your team can see this" : "Write a reply"}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void submit(); } }}
                  className="min-h-[44px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-[1.5] text-ink placeholder:text-muted/70 focus:outline-none" />
                <button type="submit" disabled={!text.trim() || sending} aria-label={mode === "note" ? "Save note" : "Send reply"}
                  className={`${primary} h-11 shrink-0 px-4`}>
                  {sending ? "Sending" : mode === "note" ? "Save note" : <><Icon d={I.send} size={16} /><span className="hidden sm:inline">Send</span></>}
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between px-1 text-[12px] text-muted">
                <span role="alert" className="text-red-300">{error}</span>
                <span className="tabular-nums">{text.length}/1000</span>
              </div>
            </form>
          </>
        )}
      </section>

      {/* Customer details (desktop) */}
      {active && (
        <aside className="hidden min-h-0 flex-col overflow-y-auto border-l border-line p-5 xl:flex">
          <div className="flex flex-col items-center text-center">
            <Avatar seed={who(active)} size={60} online={active.status === "open" && !isSnoozed(active)} />
            <p className="mt-3 text-[16px] font-semibold">{who(active)}</p>
            <p className="break-all text-[13px] text-muted">{active.email ?? "No email yet"}</p>
            {active.email && <a href={`mailto:${active.email}`} className="mt-3 text-[13px] font-semibold text-accent hover:underline">Email directly</a>}
          </div>
          <dl className="mt-6 divide-y divide-line rounded-xl border border-line text-[14px]">
            <Row k="Account" v={active.user_id ? "Signed in" : "Guest"} />
            <Row k="Started" v={stamp(active.created_at)} />
            <Row k="Last activity" v={`${ago(active.last_message_at)} ago`} />
            <Row k="Status" v={bucketOf(active)} />
            <Row k="Handled by" v={ASSIST[active.assistant]} />
            <Row k="Messages" v={String(detail?.messages.length ?? 0)} />
          </dl>

          <h3 className="mt-6 text-[13px] font-semibold text-muted">Other conversations</h3>
          {others.length === 0 ? (
            <p className="mt-2 text-[13px] text-muted">No other conversations from this visitor.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {others.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => setActiveId(t.id)} className={`w-full touch-manipulation rounded-xl border border-line px-3 py-2.5 text-left transition-colors hover:border-accent/40 ${FOCUS}`}>
                    <span className="block truncate text-[13.5px] font-medium text-ink">{t.subject || "Conversation"}</span>
                    <span className="block text-[12px] text-muted">{t.status === "closed" ? "Closed" : isSnoozed(t) ? "Snoozed" : "Open"} · {ago(t.last_message_at)} ago</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-[12.5px] leading-relaxed text-muted">Internal notes and the handled-by setting are only visible to your team. Visitors never see them.</p>
        </aside>
      )}

      {/* Phone actions sheet */}
      {sheet && active && (
        <div className="fixed inset-0 z-50 flex items-end sm:hidden" role="dialog" aria-modal="true" aria-label="Conversation actions">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-black/60" onClick={() => setSheet(false)} />
          <div className="relative w-full rounded-t-2xl border-t border-line bg-bg2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden="true" />
            <p className="px-1 text-[13px] font-medium text-muted">{who(active)}</p>
            <div className="mt-2 grid gap-1">
              <button type="button" onClick={() => { setSheet(false); toggleStatus(); }} className={menuItem}>{active.status === "closed" ? "Reopen conversation" : "Close conversation"}</button>
              {isSnoozed(active)
                ? <button type="button" onClick={() => { setSheet(false); void patch({ snoozed_until: null }, "Woken up"); }} className={menuItem}>Wake up now</button>
                : snoozePresets().map((p) => (
                  <button key={p.label} type="button" onClick={() => { setSheet(false); void patch({ snoozed_until: p.iso }, `Snoozed ${p.label.toLowerCase()}`); }} className={menuItem}>Snooze {p.label.toLowerCase()}</button>
                ))}
              <button type="button" onClick={() => { setSheet(false); void patch({ mark_unread: true }, "Marked as unread"); }} className={menuItem}>Mark as unread</button>
              {active.email && <button type="button" onClick={() => { setSheet(false); void navigator.clipboard?.writeText(active.email!); flash("Email copied"); }} className={menuItem}>Copy visitor email</button>}
              <button type="button" onClick={() => { setSheet(false); void remove(); }} className={`${menuItem} text-red-300`}>Delete conversation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function closeDetails(e: React.MouseEvent<HTMLButtonElement>) {
  const d = e.currentTarget.closest("details");
  if (d) d.open = false;
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex items-center justify-between gap-3 px-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium capitalize">{v}</dd></div>;
}

function MessageRow({ m }: { m: Msg }) {
  const mine = m.sender === "agent";
  const ai = mine && m.is_auto;
  const bubble = mine
    ? (ai ? "border border-line bg-bg2 text-ink" : "bg-accent/15 text-ink border border-accent/25")
    : "border border-line bg-bg2 text-ink";
  const corner = mine ? "rounded-br-md" : "rounded-bl-md";
  const label = ai ? (ASSIST_NAME[m.assistant ?? ""] ?? "AI assistant") : mine ? "Team" : "Visitor";
  return (
    <div className={`my-2 flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`flex max-w-[85%] flex-col sm:max-w-[72%] ${mine ? "items-end" : "items-start"}`}>
        <div className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-[1.55] ${corner} ${bubble}`}>
          {m.body}
        </div>
        <span className="mt-1 px-1 text-[12px] text-muted">{label} · {clock(m.created_at)}</span>
      </div>
    </div>
  );
}
