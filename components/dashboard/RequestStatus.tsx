import type { IndicatorAccess } from "@/lib/db/customer";

/** Pending = orange, Rejected (access removed) = red, Approved (active) = green, Expired = grey. */
const MAP = {
  pending: { label: "Pending", cls: "border-orange-400/40 bg-orange-400/10 text-orange-300", dot: "bg-orange-400" },
  active: { label: "Approved", cls: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300", dot: "bg-emerald-400" },
  revoked: { label: "Rejected", cls: "border-red-400/40 bg-red-400/10 text-red-300", dot: "bg-red-400" },
  expired: { label: "Expired", cls: "border-line bg-bg2 text-muted", dot: "bg-muted" },
} as const;

export function RequestStatus({ state }: { state: IndicatorAccess["state"] }) {
  const m = MAP[state];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${m.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} aria-hidden="true" />{m.label}
    </span>
  );
}

export const requestNo = (id: string) => `TV-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
