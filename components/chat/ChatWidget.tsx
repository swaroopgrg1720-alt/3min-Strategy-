"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useChat } from "@/components/chat/useChat";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { Avatar, Svg, I, timeOf } from "@/components/chat/chatUi";
import { HelpCenter } from "@/components/help/HelpCenter";

const HIDDEN_ON = ["/admin", "/chat"];

export function ChatWidget() {
  const path = usePathname() ?? "/";
  const hidden = HIDDEN_ON.some((p) => path === p || path.startsWith(`${p}/`));

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"home" | "messages">("home");
  const [vh, setVh] = useState<number | null>(null);
  const chat = useChat(open, !hidden);
  const { setText: setChatText } = chat;

  /** Help articles hand their question to the box: open the messages tab with it written in. */
  const openWith = (prefill?: string) => { setTab("messages"); if (prefill) setChatText(prefill); };

  // Phones: size the chat to the visible area so the keyboard never covers the message box, and stop the page behind from scrolling.
  useEffect(() => {
    if (!open || window.innerWidth >= 640) { setVh(null); return; }
    const vv = window.visualViewport;
    const fit = () => { setVh(vv ? vv.height : window.innerHeight); window.scrollTo(0, 0); };
    fit();
    vv?.addEventListener("resize", fit);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { vv?.removeEventListener("resize", fit); document.body.style.overflow = prev; };
  }, [open]);

  useEffect(() => {
    const openChat = (e: Event) => {
      const prefill = (e as CustomEvent<{ prefill?: string }>).detail?.prefill;
      setOpen(true); setTab("messages");
      if (prefill) setChatText(prefill);
    };
    window.addEventListener("3ms:open-chat", openChat);
    return () => window.removeEventListener("3ms:open-chat", openChat);
  }, [setChatText]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (hidden || !chat.available) return null;

  const last = chat.last;
  const panelStyle = vh ? { height: vh } : undefined;

  return (
    <>
      {open && (
        <div role="dialog" aria-label="Chat with the support team" style={panelStyle}
          className="chat-panel fixed inset-x-0 top-0 z-[55] flex h-[100dvh] flex-col overflow-hidden bg-bg2 sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[640px] sm:max-h-[calc(100dvh-7rem)] sm:w-[380px] sm:rounded-[22px] sm:border sm:border-line sm:shadow-[0_24px_60px_-12px_rgba(0,0,0,.7)]">

          {tab === "home" ? (
            <div className="chat-scroll min-h-0 flex-1 overflow-y-auto bg-bg">
              <header className="border-b border-line bg-bg2 px-5 pb-6 pt-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3"><Avatar size={40} /><span className="text-[14px] font-bold tracking-[0.14em] text-ink">3MIN <span className="text-accent">SCALP</span></span></div>
                  <button type="button" aria-label="Close chat" onClick={() => setOpen(false)} className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-ink/80 active:bg-forest/50"><Svg d={I.close} size={20} /></button>
                </div>
                <h2 className="mt-6 font-display text-[24px] font-semibold leading-tight tracking-tight text-ink">How can we help?</h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">Ask about the EA, licences, payments or setup.</p>
              </header>
              <div className="space-y-3 px-4 py-5">
                <button type="button" onClick={() => setTab("messages")}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-bg2 px-5 py-4 text-left transition-colors active:bg-forest/40 lg:hover:border-accent/40">
                  <span>
                    <span className="block text-[15px] font-semibold text-ink">Send us a message</span>
                    <span className="mt-0.5 block text-[13px] text-muted">Usually replies within a few hours</span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-bg"><Svg d={I.arrow} size={18} sw={2.2} /></span>
                </button>
                {chat.hasThread && last && (
                  <button type="button" onClick={() => setTab("messages")} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-bg2 px-4 py-3.5 text-left active:bg-forest/40">
                    <Avatar size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2"><span className="text-[12px] font-semibold uppercase tracking-wider text-muted">Last message</span><span className="text-[12px] text-muted">{timeOf(last.created_at)}</span></span>
                      <span className="mt-0.5 block truncate text-[15px] text-ink">{last.sender === "visitor" ? "You: " : ""}{last.body}</span>
                    </span>
                    <span className="text-muted"><Svg d={I.arrow} size={18} /></span>
                  </button>
                )}
                <div className="flex gap-2">
                  <Link href="/chat" className="flex-1 rounded-xl border border-line bg-bg2 px-3 py-2.5 text-center text-[13px] font-semibold text-ink active:bg-forest/40">Full conversation</Link>
                  <Link href="/help" className="flex-1 rounded-xl border border-line bg-bg2 px-3 py-2.5 text-center text-[13px] font-semibold text-ink active:bg-forest/40">Help centre</Link>
                </div>
                <div className="pt-3">
                  <p className="px-1 pb-3 text-[13px] font-semibold text-muted">Quick help</p>
                  <HelpCenter compact onChat={openWith} />
                </div>
                <p className="px-2 pt-3 text-center text-[12px] leading-relaxed text-muted">Never share your password, seed phrase or private keys in chat.</p>
              </div>
            </div>
          ) : (
            <>
              <header className="flex shrink-0 items-center gap-2 border-b border-line bg-bg2 px-2 py-2.5">
                <button type="button" aria-label="Back to home" onClick={() => setTab("home")} className="flex h-11 w-11 items-center justify-center rounded-full text-ink active:bg-forest/50"><Svg d={I.back} size={22} /></button>
                <div className="relative"><Avatar size={40} /><span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg2 bg-accent" aria-hidden="true" /></div>
                <div className="min-w-0 flex-1 pl-1">
                  <p className="font-display text-[16px] font-semibold leading-tight text-ink">Support team</p>
                  <p className="text-[12.5px] text-muted">Usually replies within a few hours</p>
                </div>
                <button type="button" aria-label="Close chat" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full text-ink/80 active:bg-forest/50"><Svg d={I.down} size={22} /></button>
              </header>
              <ChatMessages chat={chat} emptyHint="Start the conversation" />
            </>
          )}

          <nav aria-label="Chat sections" className="grid shrink-0 grid-cols-2 border-t border-line bg-bg2">
            {([["home", "Home", I.home], ["messages", "Messages", I.chat]] as const).map(([id, label, d]) => (
              <button key={id} type="button" onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[12px] font-semibold transition-colors duration-200 ${tab === id ? "text-accent" : "text-muted"}`}>
                <Svg d={d} size={20} />{label}
              </button>
            ))}
          </nav>
        </div>
      )}

      <button type="button" aria-label={open ? "Close chat" : "Open chat"} aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-4 right-4 z-50 h-14 w-14 items-center justify-center rounded-full bg-accent text-bg shadow-[0_10px_30px_-6px_rgba(0,0,0,.6)] transition-transform duration-200 active:scale-95 sm:bottom-5 sm:right-5 ${open ? "hidden sm:flex" : "flex"}`}>
        <Svg d={open ? I.down : I.chat} size={26} />
        {!open && chat.unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-bg bg-red-500 px-1 text-[11px] font-bold text-white">{chat.unread > 9 ? "9+" : chat.unread}</span>}
      </button>
    </>
  );
}
