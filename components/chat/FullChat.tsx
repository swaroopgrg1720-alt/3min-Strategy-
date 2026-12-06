"use client";

import Link from "next/link";
import { useState } from "react";
import { useChat } from "@/components/chat/useChat";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { Avatar, Svg, I } from "@/components/chat/chatUi";
import { HelpCenter } from "@/components/help/HelpCenter";

/**
 * Full-page conversation: the whole history with the team, and help topics beside it.
 * On phones the help topics open as their own view; on desktop both sit side by side.
 */
export function FullChat() {
  const chat = useChat(true, true);
  const [view, setView] = useState<"chat" | "help">("chat");
  const { setText } = chat;

  /** A help topic's "Ask the team" button writes the question into the box and shows the chat. */
  const onChat = (prefill?: string) => {
    setView("chat");
    if (prefill) setText(prefill);
  };

  return (
    <div className="flex h-[min(780px,calc(100dvh-9rem))] min-h-[560px] flex-col overflow-hidden rounded-3xl border border-line bg-bg2 shadow-soft lg:flex-row">
      <section className={`${view === "chat" ? "flex" : "hidden"} min-h-0 min-w-0 flex-1 flex-col lg:flex`} aria-label="Conversation">
        <header className="flex shrink-0 items-center gap-3 border-b border-line px-5 py-4">
          <div className="relative">
            <Avatar size={44} />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg2 bg-accent" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[18px] font-semibold leading-tight text-ink">Support team</h1>
            <p className="text-[13px] text-muted">Usually replies within a few hours</p>
          </div>
          <button type="button" onClick={() => setView("help")} className="flex h-11 items-center gap-2 rounded-full border border-line px-4 text-[13px] font-semibold text-ink active:bg-forest/40 lg:hidden">
            <Svg d={I.home} size={18} />Help
          </button>
        </header>

        {chat.available ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <ChatMessages chat={chat} emptyHint="Ask about the EA, the indicator, payments or setup." />
          </div>
        ) : (
          <p className="p-6 text-sm leading-relaxed text-muted">Live chat is not available right now. Please email us or use the contact form.</p>
        )}
        <p className="shrink-0 border-t border-line px-5 py-3 text-[12px] leading-snug text-muted">Never share your password, seed phrase or private keys in chat.</p>
      </section>

      <aside aria-label="Help topics" className={`${view === "help" ? "flex" : "hidden"} min-h-0 min-w-0 flex-1 flex-col bg-bg lg:flex lg:w-[380px] lg:flex-none lg:border-l lg:border-line`}>
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="font-display text-[17px] font-semibold text-ink">Help topics</h2>
          <button type="button" onClick={() => setView("chat")} className="flex h-11 items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-ink active:bg-forest/40 lg:hidden">
            <Svg d={I.back} size={18} />Back to chat
          </button>
        </div>
        <div className="chat-scroll min-h-0 flex-1 overflow-y-auto p-5">
          <HelpCenter compact onChat={onChat} />
        </div>
        <div className="shrink-0 border-t border-line px-5 py-3">
          <Link href="/help" className="text-[14px] font-semibold text-accent hover:underline">Browse all help articles</Link>
        </div>
      </aside>
    </div>
  );
}
