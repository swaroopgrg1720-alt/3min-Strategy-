"use client";

import { ChatMessages } from "@/components/chat/ChatMessages";
import { Avatar, Svg, I, timeOf } from "@/components/chat/chatUi";
import type { ChatState } from "@/components/chat/useChat";

const field = "min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none";

/** Messages: the list of conversations, then one conversation or a new one. Used by the widget and the /chat page. */
export function ChatInbox({ chat, onClose }: { chat: ChatState; onClose?: () => void }) {
  if (chat.mode === "list") return <ListView chat={chat} onClose={onClose} />;
  return <ConversationView chat={chat} onClose={onClose} />;
}

function Bar({ title, sub, left, onClose }: { title: string; sub?: string; left?: React.ReactNode; onClose?: () => void }) {
  return (
    <header className="flex shrink-0 items-center gap-2 border-b border-line bg-bg2 px-3 py-3">
      {left}
      <div className="min-w-0 flex-1 px-1">
        <p className="truncate font-display text-[17px] font-semibold leading-tight text-ink">{title}</p>
        {sub && <p className="truncate text-[12.5px] text-muted">{sub}</p>}
      </div>
      {onClose && (
        <button type="button" aria-label="Close chat" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full text-ink/80 active:bg-forest/50">
          <Svg d={I.close} size={20} />
        </button>
      )}
    </header>
  );
}

function ListView({ chat, onClose }: { chat: ChatState; onClose?: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Bar title="Messages" onClose={onClose} />
      <div className="chat-scroll min-h-0 flex-1 overflow-y-auto bg-bg">
        {!chat.available && <p className="p-6 text-sm leading-relaxed text-muted">Messages are not available right now. Please email us instead.</p>}
        {chat.available && chat.convs.length === 0 && (
          <div className="px-6 pt-16 text-center">
            <div className="mx-auto mb-4 flex justify-center"><Avatar size={56} /></div>
            <p className="font-display text-[18px] font-semibold text-ink">No messages yet</p>
            <p className="mx-auto mt-2 max-w-[260px] text-[14px] leading-relaxed text-muted">Send us a message and we will reply here. Most replies come within a few hours.</p>
          </div>
        )}
        {chat.convs.length > 0 && (
          <ul className="divide-y divide-line">
            {chat.convs.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => chat.openConv(c.id)} className="flex w-full items-center gap-3 px-4 py-4 text-left active:bg-forest/30">
                  <Avatar size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-ink">{c.subject || "Conversation with our team"}</span>
                    <span className="mt-0.5 block truncate text-[14px] text-muted">{c.last_message_preview ?? "No messages yet"}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-[12.5px] text-muted">{timeOf(c.last_message_at)}</span>
                    {c.unread_visitor > 0 && <span className="h-2.5 w-2.5 rounded-full bg-red-500" aria-label="New reply" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {chat.available && (
        <div className="shrink-0 border-t border-line bg-bg2 p-3">
          <button type="button" onClick={() => chat.startNew()} className="btn btn-primary w-full !min-h-[50px] text-[15px]">
            <Svg d={I.send} size={18} sw={2.2} /> Send us a message
          </button>
        </div>
      )}
    </div>
  );
}

function ConversationView({ chat, onClose }: { chat: ChatState; onClose?: () => void }) {
  const isNew = chat.mode === "new";
  const current = chat.convs.find((c) => c.id === chat.activeId);
  const title = isNew ? "New message" : current?.subject || "Conversation with our team";
  const back = (
    <button type="button" aria-label="Back to messages" onClick={chat.backToList} className="flex h-11 w-11 items-center justify-center rounded-full text-ink active:bg-forest/50">
      <Svg d={I.back} size={22} />
    </button>
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Bar title={title} sub={isNew ? "We usually reply within a few hours" : undefined} left={back} onClose={onClose} />
      {isNew && (
        <div className="shrink-0 border-b border-line bg-bg px-3 py-2.5">
          <input className={field} placeholder="What is it about? (optional)" aria-label="Subject" maxLength={120} value={chat.subject} onChange={(e) => chat.setSubject(e.target.value)} />
        </div>
      )}
      <ChatMessages chat={chat} emptyHint={isNew ? "Tell us what you need help with" : "Conversation"} />
    </div>
  );
}
