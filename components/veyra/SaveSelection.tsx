"use client";
import Link from "next/link";
import { useState } from "react";

export function SaveSelection({ productId }: { productId: string }) {
  const [state, setState] = useState<{ busy?: boolean; ref?: string; error?: string }>({});
  async function save() {
    setState({ busy: true });
    try {
      const r = await fetch("/api/challenge-orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ productId }) });
      const j = await r.json();
      setState(r.ok ? { ref: j.ref } : { error: j.error ?? "Something went wrong." });
    } catch { setState({ error: "Check your connection and try again." }); }
  }
  if (state.ref) return (
    <div role="status" className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
      <p className="font-semibold">Selection saved. Not paid.</p>
      <p className="mt-1 text-muted">Reference {state.ref}. No money was taken and no trading account was created.</p>
      <Link href="/dashboard" className="mt-3 inline-block font-semibold text-accent">Go to my dashboard</Link>
    </div>
  );
  return (
    <>
      <button type="button" onClick={save} disabled={state.busy} className="btn btn-primary w-full disabled:opacity-60">{state.busy ? "Saving" : "Save my selection (no payment)"}</button>
      {state.error && <p role="alert" className="mt-3 text-sm text-red-300">{state.error}</p>}
    </>
  );
}
