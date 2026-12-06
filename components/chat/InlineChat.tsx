"use client";

import { useChat } from "@/components/chat/useChat";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { Avatar } from "@/components/chat/chatUi";
import { site } from "@/lib/config/site";

/** Chat box shown on the contact page. Same conversation as the floating widget. */
export function InlineChat() {
  const chat = useChat(true, true);
  return (
    <section aria-labelledby="live-chat" className="overflow-hidden rounded-3xl border border-line bg-bg2 shadow-soft">
      <header className="flex items-center gap-3 border-b border-line px-5 py-4">
        <div className="relative">
          <Avatar size={44} />
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg2 bg-accent" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="live-chat" className="font-display text-[17px] font-semibold leading-tight">Live chat with our team</h2>
          <p className="text-[13px] text-muted">Usually replies within a few hours</p>
        </div>
      </header>
      {chat.available ? (
        <div className="flex h-[min(560px,70vh)] min-h-[420px] flex-col">
          <ChatMessages chat={chat} emptyHint="Start a conversation" />
        </div>
      ) : (
        <p className="p-6 text-sm leading-relaxed text-muted">Live chat is not available right now. Please use the form below or email {site.email}.</p>
      )}
      <p className="border-t border-line px-5 py-3 text-[12px] leading-snug text-muted">Never share your password, seed phrase or private keys in chat.</p>
    </section>
  );
}
