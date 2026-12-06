"use client";

import { useEffect, useRef } from "react";
import { Avatar, Svg, I, timeOf, dayOf } from "@/components/chat/chatUi";
import type { ChatState } from "@/components/chat/useChat";
import { QUICK_QUESTIONS } from "@/lib/config/help";

const field = "min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none";

/** Message list and composer. Used by the floating widget and the inline chat. */
export function ChatMessages({ chat, emptyHint, quick = true }: { chat: ChatState; emptyHint?: string; quick?: boolean }) {
  const { msgs, typing, text, setText, name, setName, email, setEmail, sending, error, send, ask, needsContact, signedIn } = chat;
  const scroller = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const firstPaint = useRef(true);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: firstPaint.current ? "auto" : "smooth" });
    firstPaint.current = false;
  }, [msgs, typing]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  return (
    <>
      <div ref={scroller} className="chat-scroll min-h-0 flex-1 overflow-y-auto bg-bg px-4 pb-2 pt-3" aria-live="polite">
        {msgs.length === 0 && (
          <div className="mx-auto mt-10 max-w-[280px] text-center">
            <div className="mx-auto mb-3 flex justify-center"><Avatar size={52} /></div>
            <p className="font-display text-[17px] font-semibold text-ink">{emptyHint ?? "Ask us anything"}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
              Questions about the EA, licences, payments or setup. Your conversation is kept {signedIn ? "on your account" : "on this device"}.
            </p>
          </div>
        )}
        {msgs.map((m, i) => {
          const mine = m.sender === "visitor";
          const prev = msgs[i - 1], next = msgs[i + 1];
          const newDay = !prev || dayOf(prev.created_at) !== dayOf(m.created_at);
          const firstOfGroup = !prev || prev.sender !== m.sender || newDay;
          const lastOfGroup = !next || next.sender !== m.sender || dayOf(next.created_at) !== dayOf(m.created_at);
          const bubble = mine
            ? `bg-accent text-bg ${firstOfGroup ? "" : "rounded-tr-lg"} ${lastOfGroup ? "rounded-br-md" : "rounded-br-lg"}`
            : `border border-line bg-bg2 text-ink ${firstOfGroup ? "" : "rounded-tl-lg"} ${lastOfGroup ? "rounded-bl-md" : "rounded-bl-lg"}`;
          return (
            <div key={m.k ?? m.id} className="chat-msg">
              {newDay && <p className="my-4 text-center text-[12px] font-medium text-muted">{dayOf(m.created_at)}</p>}
              <div className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"} ${firstOfGroup ? "mt-3" : "mt-1"}`}>
                {!mine && <div className="w-8 shrink-0">{lastOfGroup && <Avatar size={32} />}</div>}
                <div className={`flex max-w-[80%] flex-col ${mine ? "items-end" : "items-start"}`}>
                  <div className={`whitespace-pre-wrap break-words rounded-[18px] px-3.5 py-2.5 text-[15px] leading-[1.45] ${bubble}`}>{m.body}</div>
                  {lastOfGroup && (
                    <span className="mt-1 px-1 text-[11.5px] text-muted">
                      {mine ? timeOf(m.created_at) : `${m.is_auto ? "Automatic reply" : "Support team"} · ${timeOf(m.created_at)}`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="chat-msg mt-3 flex items-end gap-2" aria-label="Support team is typing">
            <div className="w-8 shrink-0"><Avatar size={32} /></div>
            <div className="flex items-center gap-1 rounded-[18px] rounded-bl-md border border-line bg-bg2 px-4 py-3.5">
              {[0, 1, 2].map((n) => <span key={n} className="chat-dot h-1.5 w-1.5 rounded-full bg-muted" style={{ animationDelay: `${n * 160}ms` }} />)}
            </div>
          </div>
        )}
        <div className="h-2" />
      </div>

      <form onSubmit={(e) => void send(e)} className="shrink-0 border-t border-line bg-bg2 px-3 pb-3 pt-2.5">
        {quick && msgs.length < 4 && (
          <div className="-mx-1 mb-2.5 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Quick questions">
            {QUICK_QUESTIONS.map((q) => (
              <button key={q} type="button" disabled={sending} onClick={() => ask(q)}
                className="shrink-0 rounded-full border border-line bg-bg px-3.5 py-2 text-[13px] font-medium text-ink transition-colors hover:border-accent/50 active:bg-forest/40 disabled:opacity-40">{q}</button>
            ))}
          </div>
        )}
        {needsContact && (
          <div className="mb-2.5 grid grid-cols-2 gap-2">
            <input className={field} placeholder="Name (optional)" aria-label="Your name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            <input className={field} placeholder="Email for replies" aria-label="Email for replies" type="email" inputMode="email" value={email} maxLength={254} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
        )}
        {error && <p role="alert" className="mb-2 px-1 text-[13px] text-red-300">{error}</p>}
        <div className="flex items-end gap-2 rounded-[24px] border border-line bg-bg py-1.5 pl-4 pr-1.5 transition-colors duration-200 focus-within:border-accent/70">
          <textarea ref={area} value={text} onChange={(e) => setText(e.target.value)} rows={1} maxLength={1000} placeholder="Write a message" aria-label="Message"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(hover: hover)").matches) { e.preventDefault(); void send(); } }}
            className="max-h-[120px] min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-[16px] leading-[1.4] text-ink placeholder:text-muted/70 focus:outline-none" />
          <button type="submit" aria-label="Send message" disabled={!text.trim() || sending}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-bg transition-opacity duration-200 disabled:opacity-30 active:brightness-90"><Svg d={I.send} size={20} sw={2.3} /></button>
        </div>
        {needsContact && <p className="mt-2 px-2 text-[12px] leading-snug text-muted">Add your email so we can reply if you leave this page.</p>}
      </form>
    </>
  );
}
