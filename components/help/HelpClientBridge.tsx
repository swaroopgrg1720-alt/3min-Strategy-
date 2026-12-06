"use client";

import { HelpCenter } from "@/components/help/HelpCenter";

/** Opens the chat widget (or the full chat page) with the question already written. */
export function HelpClientBridge() {
  const onChat = (prefill?: string) => {
    window.dispatchEvent(new CustomEvent("3ms:open-chat", { detail: { prefill } }));
  };
  return <HelpCenter onChat={onChat} />;
}
