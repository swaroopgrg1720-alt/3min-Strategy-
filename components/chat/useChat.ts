"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface Msg { id: string; sender: "visitor" | "agent"; body: string; created_at: string; is_auto?: boolean; pending?: boolean; k?: string }

const KEY = "3ms_chat_token";
const store = {
  get: () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } },
  set: (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } },
};

/**
 * Shared chat state for the floating widget and the inline chat on /contact.
 * `active` = the chat is visible (polls faster). `enabled` = the chat may run at all.
 */
export function useChat(active: boolean, enabled: boolean) {
  const [available, setAvailable] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [unread, setUnread] = useState(0);
  const [signedIn, setSignedIn] = useState(false);
  const [hasThread, setHasThread] = useState(false);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const tokenRef = useRef("");
  const lastRef = useRef("");
  const holdRef = useRef(false);
  const busy = useRef(false);

  const headers = useCallback((): HeadersInit => (tokenRef.current ? { "x-chat-token": tokenRef.current } : {}), []);
  useEffect(() => { tokenRef.current = store.get(); }, []);

  const merge = useCallback((incoming: Msg[]) => {
    if (!incoming.length) return;
    setMsgs((cur) => {
      const have = new Set(cur.map((m) => m.id));
      const add = incoming.filter((m) => !have.has(m.id));
      const base = cur.filter((m) => !(m.pending && incoming.some((n) => n.sender === "visitor" && n.body === m.body)));
      if (!add.length && base.length === cur.length) return cur;
      return [...base, ...add].sort((a, b) => a.created_at.localeCompare(b.created_at));
    });
    const newest = incoming.reduce((a, m) => (m.created_at > a ? m.created_at : a), "");
    if (newest > lastRef.current) lastRef.current = newest;
  }, []);

  const poll = useCallback(async (isOpen: boolean) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const qs = isOpen ? `?open=1${lastRef.current ? `&after=${encodeURIComponent(lastRef.current)}` : ""}` : "";
      const res = await fetch(`/api/chat/thread${qs}`, { headers: headers(), cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      if (j.available === false) { setAvailable(false); return; }
      setSignedIn(!!j.signedIn);
      if (j.email) setEmail((e) => e || j.email);
      setHasThread(!!j.thread);
      setUnread(j.unread ?? 0);
      if (isOpen && !holdRef.current) merge(j.messages ?? []);
    } catch { /* offline: try again next tick */ } finally { busy.current = false; }
  }, [headers, merge]);

  // Unread check while closed (slow), live updates while open. Paused when the tab is in the background.
  useEffect(() => {
    if (!enabled) return;
    poll(active);
    const id = window.setInterval(() => { if (!document.hidden) poll(active); }, active ? 5_000 : 30_000);
    return () => window.clearInterval(id);
  }, [active, enabled, poll]);

  /** Sends a message body. On failure the text is put back so nothing is lost. */
  async function sendBody(raw: string) {
    const body = raw.trim();
    if (!body || sending) return;
    setSending(true); setError("");
    const temp: Msg = { id: `tmp-${Date.now()}`, sender: "visitor", body, created_at: new Date().toISOString(), pending: true };
    setMsgs((c) => [...c, temp]);
    try {
      const res = await fetch("/api/chat/message", {
        method: "POST", headers: { "Content-Type": "application/json", ...headers() },
        body: JSON.stringify({ body, name: name.trim(), email: email.trim() }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Message not sent.");
      if (j.token) { tokenRef.current = j.token; store.set(j.token); }
      setHasThread(true);
      // Swap the instant copy for the saved one in place (same key), so nothing flickers.
      setMsgs((c) => (c.some((m) => m.id === j.message.id)
        ? c.filter((m) => m.id !== temp.id)
        : c.map((m) => (m.id === temp.id ? { ...j.message, k: temp.id } : m))));
      if (j.message.created_at > lastRef.current) lastRef.current = j.message.created_at;
      if (Array.isArray(j.auto) && j.auto.length) {
        // Short "typing" moment so an instant reply does not feel abrupt.
        holdRef.current = true; setTyping(true);
        window.setTimeout(() => { merge(j.auto); setTyping(false); holdRef.current = false; }, 1100);
      }
    } catch (err) {
      setMsgs((c) => c.filter((m) => m.id !== temp.id));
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

  /** One-tap quick question. */
  const ask = (q: string) => { void sendBody(q); };

  return {
    available, msgs, unread, signedIn, hasThread, text, setText, name, setName, email, setEmail,
    sending, typing, error, send, ask, last: msgs[msgs.length - 1], needsContact: !hasThread && !signedIn,
  };
}

export type ChatState = ReturnType<typeof useChat>;
