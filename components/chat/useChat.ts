"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface Msg { id: string; sender: "visitor" | "agent"; body: string; created_at: string; is_auto?: boolean; pending?: boolean; k?: string }
export interface Conv { id: string; subject: string | null; name: string | null; status: "open" | "closed"; last_message_at: string; last_message_preview: string | null; unread_visitor: number; created_at: string }
export type Mode = "list" | "new" | "thread";

const KEY = "3ms_chat_tokens"; // { [conversationId]: private token }
const OLD_KEY = "3ms_chat_token"; // single token from the first version of the chat

function readTokens(): Record<string, string> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (v && typeof v === "object" && Object.keys(v).length) return v as Record<string, string>;
    const old = localStorage.getItem(OLD_KEY);
    return old ? { legacy: old } : {};
  } catch { return {}; }
}
function writeTokens(m: Record<string, string>) {
  try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* private mode */ }
}
function tokenHeader(): HeadersInit {
  const vals = Object.values(readTokens());
  return vals.length ? { "x-chat-token": vals.join(",") } : {};
}

/**
 * Shared chat state: the visitor's list of conversations, one open conversation, and new-conversation mode.
 * `active` = the chat is on screen (polls faster). `enabled` = the chat may run at all.
 */
export function useChat(active: boolean, enabled: boolean) {
  const [available, setAvailable] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [convs, setConvs] = useState<Conv[]>([]);
  const [unread, setUnread] = useState(0);
  const [mode, setMode] = useState<Mode>("list");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const activeRef = useRef<string | null>(null);
  const lastRef = useRef<Record<string, string>>({});
  const holdRef = useRef(false);

  const pollList = useCallback(async () => {
    try {
      const res = await fetch("/api/chat/threads", { headers: tokenHeader(), cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      if (j.available === false) { setAvailable(false); return; }
      setSignedIn(!!j.signedIn);
      if (j.email) setEmail((e) => e || j.email);
      setConvs(j.threads ?? []);
      setUnread(j.unread ?? 0);
    } catch { /* offline: try again on the next tick */ }
  }, []);

  const mergeMsgs = useCallback((incoming: Msg[]) => {
    if (!incoming.length) return;
    setMsgs((cur) => {
      const have = new Set(cur.map((m) => m.id));
      const add = incoming.filter((m) => !have.has(m.id));
      const base = cur.filter((m) => !(m.pending && incoming.some((n) => n.sender === "visitor" && n.body === m.body)));
      if (!add.length && base.length === cur.length) return cur;
      return [...base, ...add].sort((a, b) => a.created_at.localeCompare(b.created_at));
    });
    const id = activeRef.current;
    const newest = incoming.reduce((a, m) => (m.created_at > a ? m.created_at : a), "");
    if (id && newest > (lastRef.current[id] ?? "")) lastRef.current[id] = newest;
  }, []);

  const pollThread = useCallback(async (id: string) => {
    const after = lastRef.current[id];
    const qs = `id=${encodeURIComponent(id)}&open=1${after ? `&after=${encodeURIComponent(after)}` : ""}`;
    try {
      const res = await fetch(`/api/chat/thread?${qs}`, { headers: tokenHeader(), cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      if (activeRef.current !== id || holdRef.current) return;
      mergeMsgs(j.messages ?? []);
    } catch { /* try again next tick */ }
  }, [mergeMsgs]);

  // Conversation list: live while the chat is open, slow when closed (for the unread count).
  useEffect(() => {
    if (!enabled) return;
    void pollList();
    const id = window.setInterval(() => { if (!document.hidden) void pollList(); }, active ? 10_000 : 45_000);
    return () => window.clearInterval(id);
  }, [active, enabled, pollList]);

  // Open conversation: messages every 5 seconds while it is on screen.
  useEffect(() => {
    if (!enabled || !active || mode !== "thread" || !activeId) return;
    void pollThread(activeId);
    const id = window.setInterval(() => { if (!document.hidden) void pollThread(activeId); }, 5_000);
    return () => window.clearInterval(id);
  }, [active, enabled, mode, activeId, pollThread]);

  const openConv = useCallback((id: string) => {
    activeRef.current = id;
    lastRef.current[id] = "";
    setActiveId(id); setMsgs([]); setMode("thread"); setError("");
  }, []);

  const startNew = useCallback((prefill?: string) => {
    activeRef.current = null;
    setActiveId(null); setMsgs([]); setMode("new"); setError("");
    if (prefill) setText(prefill);
  }, []);

  const backToList = useCallback(() => {
    activeRef.current = null;
    setActiveId(null); setMsgs([]); setMode("list"); setError("");
    void pollList();
  }, [pollList]);

  /** Sends a message. In list or new mode it starts a conversation; in thread mode it goes into the open one. */
  async function sendBody(raw: string) {
    const body = raw.trim();
    if (!body || sending) return;
    setSending(true); setError("");
    const tid = mode === "thread" ? activeRef.current : null;
    const temp: Msg = { id: `tmp-${Date.now()}`, sender: "visitor", body, created_at: new Date().toISOString(), pending: true };
    if (tid) setMsgs((c) => [...c, temp]);
    try {
      const res = await fetch("/api/chat/message", {
        method: "POST", headers: { "Content-Type": "application/json", ...tokenHeader() },
        body: JSON.stringify({ body, thread_id: tid ?? undefined, subject: subject.trim(), name: name.trim(), email: email.trim() }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Message not sent.");
      const id: string = j.thread_id;
      if (j.token) { const m = readTokens(); delete m.legacy; m[id] = j.token; writeTokens(m); }
      if (!tid) {
        activeRef.current = id; lastRef.current[id] = j.message.created_at;
        setActiveId(id); setMode("thread"); setSubject(""); setMsgs([j.message]);
      } else {
        setMsgs((c) => (c.some((m) => m.id === j.message.id) ? c.filter((m) => m.id !== temp.id) : c.map((m) => (m.id === temp.id ? { ...j.message, k: temp.id } : m))));
        if (j.message.created_at > (lastRef.current[id] ?? "")) lastRef.current[id] = j.message.created_at;
      }
      if (Array.isArray(j.auto) && j.auto.length) {
        // A short "typing" moment so an instant reply does not feel abrupt.
        const auto = j.auto as Msg[];
        holdRef.current = true; setTyping(true);
        window.setTimeout(() => { mergeMsgs(auto); setTyping(false); holdRef.current = false; }, 1100);
      }
      void pollList();
    } catch (err) {
      if (tid) setMsgs((c) => c.filter((m) => m.id !== temp.id));
      setText((cur) => cur || body);
      setError(err instanceof Error ? err.message : "Message not sent.");
    } finally { setSending(false); }
  }

  /** Sends whatever is in the box. */
  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setText("");
    await sendBody(body);
  }

  /** One-tap question: starts a conversation with it. */
  const ask = (q: string) => { setText(""); void sendBody(q); };

  return {
    available, signedIn, convs, unread, mode, activeId, msgs, text, setText, subject, setSubject,
    name, setName, email, setEmail, sending, typing, error, send, ask,
    openConv, startNew, backToList,
    needsContact: !signedIn && convs.length === 0,
  };
}

export type ChatState = ReturnType<typeof useChat>;
