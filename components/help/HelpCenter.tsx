"use client";

import { useMemo, useState } from "react";
import { ARTICLES, HELP_CATEGORIES, type Article } from "@/lib/config/help";

/**
 * Searchable help articles. Used on /help (full) and inside the chat widget (compact).
 * onChat(prefill) opens the conversation, with the question already written in the box.
 */
function ArticleRow({ a, isOpen, onToggle, onChat }: { a: Article; isOpen: boolean; onToggle: () => void; onChat: (prefill?: string) => void }) {
  return (
    <div>
      <button type="button" aria-expanded={isOpen} onClick={onToggle}
        className={`group w-full rounded-2xl border px-4 py-3.5 text-left transition-colors ${isOpen ? "border-accent/40 bg-forest/25" : "border-line bg-bg2 hover:border-accent/30"}`}>
        <span className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold leading-snug text-ink">{a.q}</span>
          <span aria-hidden="true" className={`shrink-0 text-accent transition-transform ${isOpen ? "rotate-45" : ""}`}>+</span>
        </span>
      </button>
      {isOpen && (
        <div className="mt-2 rounded-2xl border border-line bg-bg2/60 p-4 sm:p-5">
          {a.a.map((p) => <p key={p} className="text-[15px] leading-relaxed text-ink/90 [&:not(:first-child)]:mt-3">{p}</p>)}
          {a.steps && (
            <ol className="mt-4 space-y-2.5">
              {a.steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-ink/90">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-[12px] font-bold text-accent">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <span className="text-[13px] text-muted">Still stuck?</span>
            <button type="button" onClick={() => onChat(a.q)} className="btn btn-primary !min-h-[40px] !px-4 !py-2 text-sm">Ask the team about this</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function HelpCenter({ compact = false, onChat }: { compact?: boolean; onChat: (prefill?: string) => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return null;
    return ARTICLES.filter((a) => `${a.q} ${a.a.join(" ")} ${(a.steps ?? []).join(" ")}`.toLowerCase().includes(needle));
  }, [q]);

  return (
    <div className={compact ? "space-y-4" : "space-y-10"}>
      <label className="relative block">
        <span className="sr-only">Search help</span>
        <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help articles"
          className="min-h-[48px] w-full rounded-2xl border border-line bg-bg2 pl-11 pr-4 text-[16px] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none" />
      </label>

      {results ? (
        <div className="space-y-2">
          {results.length === 0 && <p className="py-6 text-center text-sm text-muted">No articles match. Ask the team and we will help.</p>}
          {results.map((a) => <ArticleRow key={a.id} a={a} isOpen={open === a.id} onToggle={() => setOpen(open === a.id ? null : a.id)} onChat={onChat} />)}
        </div>
      ) : compact ? (
        <div className="space-y-2">
          <p className="px-1 text-[12px] font-semibold uppercase tracking-wider text-muted">Popular</p>
          {ARTICLES.slice(0, 5).map((a) => <ArticleRow key={a.id} a={a} isOpen={open === a.id} onToggle={() => setOpen(open === a.id ? null : a.id)} onChat={onChat} />)}
        </div>
      ) : (
        HELP_CATEGORIES.map((c) => {
          const items = ARTICLES.filter((a) => a.cat === c.id);
          if (items.length === 0) return null;
          return (
            <section key={c.id} aria-labelledby={`cat-${c.id}`}>
              <h2 id={`cat-${c.id}`} className="font-display text-xl font-semibold">{c.title}</h2>
              <div className="mt-4 space-y-2">{items.map((a) => <ArticleRow key={a.id} a={a} isOpen={open === a.id} onToggle={() => setOpen(open === a.id ? null : a.id)} onChat={onChat} />)}</div>
            </section>
          );
        })
      )}
    </div>
  );
}
