"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface Msg {
  id: string; sender: "visitor" | "agent"; body: string; created_at: string; is_auto?: boolean;
  /** Stable key. A visitor message keeps its key from the moment it is shown until it is confirmed. */
  k?: string;
  /** Shown before the server has confirmed it. Only these bubbles can be replaced by a server copy. */
  local?: boolean;
  /** The message did not reach the server. The bubble offers a retry. */
  failed?: boolean; reason?: string;
}
export interface Conv { id: string; subject: string | null; name: string | null; status: "open" | "closed"; last_message_at: string; last_message_preview: string | null; unread_visitor: number; created_at: string }
export type Mode = "list" | "new" | "thread";

const KEY = "3ms_chat_tokens"; // { [conversationId]: private token }
const OLD_KEY = "3ms_chat_token"; // single token from the first version of the chat

/** How long the "typing" dots show while waiting for a reply. A person may reply later; the message stays either way. */
const TYPING_MS = 20_000;
/** After each send, the open conversation is checked every 1.5 seconds for this long. */
const FAST_MS = 30_000;

const byTime = (a: Msg, b: Msg) => a.created_at.localeCompare(b.created_at);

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

/** Puts the confirmed message in place of its on-screen bubble (or adds it), without ever showing it twice. */
function placeSent(cur: Msg[], k: string | undefined, sent: Msg): Msg[] {
  const hasLocal = !!k && cur.some((m) => m.k === k);
  const hasServer = cur.some((m) => m.id === sent.id);
  const next = hasLocal ? cur.map((m) => (m.k === k ? sent : m)) : hasServer ? cur : [...cur, sent];
  const seen = new Set<string>();
  const out: Msg[] = [];
  for (const m of next) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    out.push(m);
  }
  return out.sort(byTime);
}

interface Meta { subject: string; name: string; email: string }

/**
 * Shared chat state: the visitor's list of conversations, one open conversation, and new-conversation mode.
 * `active` = the chat is on screen (polls faster). `enabled` = the chat may run at all.
 *
 * Sending is instant: a visitor's message appears at once as Sent, the composer stays free for the next message,
 * and the request goes out in the background, one message at a time, so order is kept. A bubble changes only if the
 * request really fails, and then it offers Retry.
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
  const [typing, setTyping] = useState(false);
  const activeRef = useRef<string | null>(null);
  const modeRef = useRef<Mode>("list");
  const lastRef = useRef<Record<string, string>>({});
  const fastUntil = useRef(0);
  const awaiting = useRef<string | null>(null); // server time of the visitor's last message, until a reply arrives
  const typingTimer = useRef<number | undefined>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve()); // sends go out one at a time, in order
  const keySeq = useRef(0);

  useEffect(() => { modeRef.current = mode; }, [mode]);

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

  const stopTyping = useCallback(() => {
    awaiting.current = null;
    window.clearTimeout(typingTimer.current);
    setTyping(false);
  }, []);

  const startTyping = useCallback(() => {
    fastUntil.current = Date.now() + FAST_MS;
    setTyping(true);
    window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(stopTyping, TYPING_MS);
  }, [stopTyping]);

  const mergeMsgs = useCallback((incoming: Msg[]) => {
    if (!incoming.length) return;
    const since = awaiting.current;
    if (since && incoming.some((m) => m.sender === "agent" && m.created_at > since)) stopTyping();
    setMsgs((cur) => {
      const have = new Set(cur.map((m) => m.id));
      const add = incoming.filter((m) => !have.has(m.id));
      // Each new server copy replaces one unconfirmed bubble with the same text (one at a time, so repeats stay correct).
      let base = cur;
      for (const n of add) {
        if (n.sender !== "visitor") continue;
        const i = base.findIndex((m) => m.local && !m.failed && m.sender === "visitor" && m.body === n.body);
        if (i >= 0) base = base.filter((_, j) => j !== i);
      }
      if (!add.length && base.length === cur.length) return cur;
      return [...base, ...add].sort(byTime);
    });
    const id = activeRef.current;
    const newest = incoming.reduce((a, m) => (m.created_at > a ? m.created_at : a), "");
    if (id && newest > (lastRef.current[id] ?? "")) lastRef.current[id] = newest;
  }, [stopTyping]);

  const pollThread = useCallback(async (id: string) => {
    const after = lastRef.current[id];
    const qs = `id=${encodeURIComponent(id)}&open=1${after ? `&after=${encodeURIComponent(after)}` : ""}`;
    try {
      const res = await fetch(`/api/chat/thread?${qs}`, { headers: tokenHeader(), cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      if (activeRef.current !== id) return;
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

  // Open conversation: every 4.5 seconds while on screen, and every 1.5 seconds for a short time after each send.
  useEffect(() => {
    if (!enabled || !active || mode !== "thread" || !activeId) return;
    void pollThread(activeId);
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      if (document.hidden) return;
      if (Date.now() < fastUntil.current || tick % 3 === 0) void pollThread(activeId);
    }, 1_500);
    const onVisible = () => { if (!document.hidden) void pollThread(activeId); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, enabled, mode, activeId, pollThread]);

  const openConv = useCallback((id: string) => {
    activeRef.current = id;
    lastRef.current[id] = "";
    stopTyping();
    setActiveId(id); setMsgs([]); setMode("thread");
  }, [stopTyping]);

  const startNew = useCallback((prefill?: string) => {
    activeRef.current = null;
    stopTyping();
    setActiveId(null); setMsgs([]); setMode("new");
    if (prefill) setText(prefill);
  }, [stopTyping]);

  const backToList = useCallback(() => {
    activeRef.current = null;
    stopTyping();
    setActiveId(null); setMsgs([]); setMode("list");
    void pollList();
  }, [pollList, stopTyping]);

  /** Sends one visitor message to the server. Runs in line, so messages arrive in the order they were written. */
  async function deliver(local: Msg, body: string, meta: Meta) {
    const k = local.k;
    try {
      // Read the conversation now: an earlier message in the line may have just started it.
      const tid = activeRef.current;
      const res = await fetch("/api/chat/message", {
        method: "POST", headers: { "Content-Type": "application/json", ...tokenHeader() },
        body: JSON.stringify({ body, thread_id: tid ?? undefined, subject: meta.subject, name: meta.name, email: meta.email }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Not sent. Tap to retry.");
      const id: string = j.thread_id;
      if (j.token) { const m = readTokens(); delete m.legacy; m[id] = j.token; writeTokens(m); }
      if (!activeRef.current) {
        // The first message of a new conversation: it becomes the open one.
        activeRef.current = id;
        setActiveId(id);
        if (modeRef.current === "new") { setMode("thread"); setSubject(""); }
      }
      if (activeRef.current === id) {
        lastRef.current[id] = j.message.created_at;
        awaiting.current = j.message.created_at;
        setMsgs((cur) => placeSent(cur, k, { ...j.message, sender: "visitor", k }));
      }
      void pollList();
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Not sent. Tap to retry.";
      setMsgs((cur) => cur.map((m) => (m.k === k ? { ...m, failed: true, reason } : m)));
      stopTyping();
    }
  }

  function enqueue(local: Msg, body: string) {
    const meta: Meta = { subject: subject.trim(), name: name.trim(), email: email.trim() };
    queue.current = queue.current.then(() => deliver(local, body, meta));
  }

  /** Shows the visitor's message at once as Sent, then sends it in the background. */
  function sendBody(raw: string) {
    const body = raw.trim();
    if (!body) return;
    const k = `local-${Date.now()}-${keySeq.current++}`;
    const local: Msg = { id: k, k, sender: "visitor", body, created_at: new Date().toISOString(), local: true };
    setMsgs((c) => [...c, local]);
    startTyping();
    enqueue(local, body);
  }

  /** Sends whatever is in the box. The box clears at once, so the next message can be written straight away. */
  function send(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    sendBody(body);
  }

  /** Sends a message that failed earlier. */
  function retry(k: string) {
    const m = msgs.find((x) => x.k === k);
    if (!m) return;
    setMsgs((cur) => cur.map((x) => (x.k === k ? { ...x, failed: false, reason: undefined } : x)));
    startTyping();
    enqueue({ ...m, failed: false, reason: undefined, local: true }, m.body);
  }

  /** One-tap question: starts a new conversation with it. */
  function ask(q: string) {
    setText("");
    startNew();
    sendBody(q);
  }

  return {
    available, signedIn, convs, unread, mode, activeId, msgs, text, setText, subject, setSubject,
    name, setName, email, setEmail, typing, send, ask, retry,
    openConv, startNew, backToList,
    needsContact: !signedIn && convs.length === 0,
  };
}

export type ChatState = ReturnType<typeof useChat>;
