"use client";

import { Avatar } from "@/components/chat/chatUi";

/** Contact-page card. The button opens the chat window instead of showing a second chat box. */
export function InlineChat() {
  const openChat = () => window.dispatchEvent(new CustomEvent("3ms:open-chat", { detail: {} }));
  return (
    <section aria-labelledby="live-chat" className="flex items-center gap-4 rounded-3xl border border-line bg-bg2 p-5 shadow-soft sm:p-6">
      <div className="relative shrink-0">
        <Avatar size={48} />
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg2 bg-accent" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <h2 id="live-chat" className="font-display text-[17px] font-semibold leading-tight text-ink">Send us a message</h2>
        <p className="mt-0.5 text-[13px] text-muted">Usually replies within a few hours</p>
      </div>
      <button type="button" onClick={openChat} className="btn btn-primary shrink-0 !min-h-[44px] !px-5 text-sm">Open chat</button>
    </section>
  );
}
