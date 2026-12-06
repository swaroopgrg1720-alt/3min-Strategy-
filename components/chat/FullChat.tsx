"use client";

import Link from "next/link";
import { useChat } from "@/components/chat/useChat";
import { ChatInbox } from "@/components/chat/ChatInbox";

/** Full-page Messages: the same list and conversations as the chat window, on a bigger screen. */
export function FullChat() {
  const chat = useChat(true, true);
  return (
    <div className="flex h-[min(780px,calc(100dvh-9rem))] min-h-[560px] flex-col overflow-hidden rounded-3xl border border-line bg-bg2 shadow-soft">
      {chat.available ? <ChatInbox chat={chat} /> : <p className="p-6 text-sm leading-relaxed text-muted">Messages are not available right now.</p>}
      <div className="shrink-0 border-t border-line px-5 py-3 text-[13px]">
        <Link href="/help" className="font-semibold text-accent hover:underline">Browse help articles</Link>
      </div>
    </div>
  );
}
