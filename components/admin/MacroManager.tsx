"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MACRO_LIMITS, STARTER_MACROS, type Macro } from "@/lib/chat/macros";

const field = "mt-1.5 w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-accent/60 focus:outline-none";
const btn = "inline-flex min-h-[38px] items-center rounded-full border border-line bg-bg px-3.5 text-[13px] font-semibold text-ink transition-colors hover:border-accent/50 active:bg-forest/40 disabled:opacity-40";
const PLACEHOLDERS = ["{{first_name}}", "{{name}}", "{{email}}"];

type Draft = { id: string | null; title: string; category: string; body: string };
const blank = (): Draft => ({ id: null, title: "", category: "General", body: "" });

/** Settings → Chat macros: saved replies the team can insert into a chat reply. */
export function MacroManager() {
  const [macros, setMacros] = useState<Macro[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/macros", { cache: "no-store" });
    if (!r.ok) { setError("Could not load macros."); return; }
    const j = (await r.json()) as { macros?: Macro[] };
    setMacros(j.macros ?? []);
    setLoaded(true);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const categories = useMemo(() => Array.from(new Set(macros.map((m) => m.category))).sort(), [macros]);
  const groups = useMemo(() => {
    const n = q.trim().toLowerCase();
    const shown = macros.filter((m) => !n || `${m.title} ${m.category} ${m.body}`.toLowerCase().includes(n));
    const map = new Map<string, Macro[]>();
    for (const m of shown) map.set(m.category, [...(map.get(m.category) ?? []), m]);
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [macros, q]);

  async function save() {
    if (!draft) return;
    setBusy(true); setError(""); setNote("");
    const payload = { title: draft.title.trim(), category: draft.category.trim() || "General", body: draft.body.trim() };
    const r = await fetch(draft.id ? `/api/admin/macros/${draft.id}` : "/api/admin/macros", {
      method: draft.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    const j = (await r.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!r.ok) { setError(j.error ?? "Could not save the macro."); return; }
    setDraft(null);
    setNote(draft.id ? "Macro updated" : "Macro added");
    await load();
  }

  async function remove(m: Macro) {
    if (!window.confirm(`Delete the macro "${m.title}"?`)) return;
    const r = await fetch(`/api/admin/macros/${m.id}`, { method: "DELETE" });
    if (!r.ok) { setError("Could not delete the macro."); return; }
    setNote("Macro deleted");
    await load();
  }

  async function addStarters() {
    setBusy(true); setError(""); setNote("");
    const r = await fetch("/api/admin/macros", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bulk: STARTER_MACROS }) });
    const j = (await r.json().catch(() => ({}))) as { error?: string; added?: number };
    setBusy(false);
    if (!r.ok) { setError(j.error ?? "Could not add the starter macros."); return; }
    setNote(`${j.added ?? STARTER_MACROS.length} starter macros added. Edit them to fit your voice.`);
    await load();
  }

  function insertPlaceholder(p: string) {
    setDraft((d) => (d ? { ...d, body: `${d.body}${d.body && !d.body.endsWith(" ") ? " " : ""}${p}` } : d));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search macros" aria-label="Search macros"
          className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-line bg-bg px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none sm:max-w-xs" />
        <button type="button" onClick={() => setDraft(blank())} className="btn btn-primary !min-h-[42px] !px-5 text-sm">New macro</button>
      </div>

      {note && <p role="status" className="text-[13px] font-semibold text-accent">{note}</p>}
      {error && <p role="alert" className="text-[13px] text-red-300">{error}</p>}

      {draft && (
        <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="space-y-4 rounded-2xl border border-accent/30 bg-bg p-5">
          <p className="font-display text-[16px] font-semibold">{draft.id ? "Edit macro" : "New macro"}</p>
          <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
            <label className="block text-[13px] font-medium text-muted">Title
              <input className={field} value={draft.title} maxLength={MACRO_LIMITS.title} required onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="For example: Payment received" />
            </label>
            <label className="block text-[13px] font-medium text-muted">Category
              <input className={field} list="macro-categories" value={draft.category} maxLength={MACRO_LIMITS.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="General" />
              <datalist id="macro-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
          </div>
          <label className="block text-[13px] font-medium text-muted">Reply text
            <textarea className={`${field} min-h-[120px] resize-y`} value={draft.body} maxLength={MACRO_LIMITS.body} required rows={5} onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="Hi {{first_name}}, thanks for getting in touch…" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] text-muted">Insert:</span>
              {PLACEHOLDERS.map((p) => <button key={p} type="button" onClick={() => insertPlaceholder(p)} className="rounded-full border border-line px-2.5 py-1 font-mono text-[12px] text-muted hover:text-ink">{p}</button>)}
              <span className="text-[12px] text-muted">{draft.body.length}/{MACRO_LIMITS.body}</span>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDraft(null)} className={btn}>Cancel</button>
              <button type="submit" disabled={busy} className="btn btn-primary !min-h-[38px] !px-5 text-sm disabled:opacity-40">{busy ? "Saving…" : "Save macro"}</button>
            </div>
          </div>
        </form>
      )}

      {!loaded && <p className="text-sm text-muted">Loading macros…</p>}

      {loaded && macros.length === 0 && !draft && (
        <div className="rounded-2xl border border-dashed border-line p-6 text-center">
          <p className="font-display text-[16px] font-semibold">No macros yet</p>
          <p className="mx-auto mt-1 max-w-md text-[14px] leading-relaxed text-muted">Macros are saved replies. Insert them into a chat with one tap. Start with our set and edit it to fit your voice.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => void addStarters()} disabled={busy} className="btn btn-primary !min-h-[40px] text-sm disabled:opacity-40">Add starter macros</button>
            <button type="button" onClick={() => setDraft(blank())} className={btn}>Write my own</button>
          </div>
        </div>
      )}

      {groups.map(([category, items]) => (
        <section key={category} aria-label={category}>
          <h3 className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-muted">{category}<span className="font-normal normal-case tracking-normal">· {items.length}</span></h3>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
            {items.map((m) => (
              <li key={m.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-ink">{m.title}</p>
                  <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-muted">{m.body}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => setDraft({ id: m.id, title: m.title, category: m.category, body: m.body })} className={btn}>Edit</button>
                  <button type="button" onClick={() => void remove(m)} className={`${btn} text-red-300`}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {loaded && macros.length > 0 && groups.length === 0 && <p className="text-sm text-muted">No macros match “{q}”.</p>}
    </div>
  );
}
