import { LogoMark } from "@/components/ui/Logo";

/**
 * A sample license card shown on the public pricing cards. It is an illustration only:
 * no real licence number, account or expiry date. It sweeps once when it scrolls into view.
 */
export function LicensePreview({ tone, label, access }: { tone: "green" | "gold"; label: string; access: string }) {
  const gold = tone === "gold";
  const accent = gold ? "#3DA5FF" : "#00E59B";
  const bg = gold
    ? "radial-gradient(120% 90% at 0% 0%, rgba(61,165,255,.26) 0%, transparent 55%), linear-gradient(135deg, #0E2F52 0%, #0A1F38 48%, #050F1E 100%)"
    : "radial-gradient(120% 90% at 0% 0%, rgba(0,229,155,.22) 0%, transparent 55%), linear-gradient(135deg, #1F5A41 0%, #123024 48%, #0B1913 100%)";
  const edge = gold ? "rgba(61,165,255,.35)" : "rgba(0,229,155,.28)";

  return (
    <figure className="license-tilt mx-auto w-full max-w-[360px]">
      <div
        className="license-preview relative isolate aspect-[1.586/1] w-full overflow-hidden rounded-[22px] text-white"
        style={{ background: bg, boxShadow: `0 24px 40px -18px rgba(0,0,0,.7), inset 0 0 0 1px ${edge}, inset 0 1px 0 rgba(255,255,255,.14)` }}
      >
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-[.07]" style={{ backgroundImage: "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 7px)" }} aria-hidden="true" />
        <svg className="pointer-events-none absolute -bottom-16 -right-12 -z-10 h-56 w-56 opacity-[.13]" viewBox="0 0 200 200" fill="none" stroke={accent} strokeWidth=".8" aria-hidden="true">
          {[90, 74, 58, 42, 26].map((r) => <circle key={r} cx="100" cy="100" r={r} />)}
        </svg>
        <div className="card-sheen pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

        <div className="flex h-full flex-col justify-between p-[6%]">
          <div className="flex items-start justify-between gap-2">
            <span className="flex items-center gap-2">
              <LogoMark size={24} />
              <span className="text-[12px] font-bold tracking-[0.14em]">3MIN <span style={{ color: accent }}>SCALP</span></span>
            </span>
            <span className="rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none" style={{ borderColor: edge, color: accent }}>{label}</span>
          </div>
          <p className="font-mono text-[15px] font-medium" style={{ letterSpacing: ".14em", textShadow: "0 1px 0 rgba(0,0,0,.55)" }}>EURUSD · GBPUSD · XAUUSD</p>
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10.5px] font-medium leading-none text-white/55">Access</p>
              <p className="mt-1.5 text-[14px] font-semibold leading-none">{access}</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1.5 text-[11px] font-semibold leading-none">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} aria-hidden="true" />Sample
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted">Example layout. Not a real licence.</figcaption>
    </figure>
  );
}
