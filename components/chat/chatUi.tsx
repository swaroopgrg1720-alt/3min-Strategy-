export const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export const dayOf = (iso: string) => {
  const d = new Date(iso), n = new Date();
  if (d.toDateString() === n.toDateString()) return "Today";
  const y = new Date(n.getTime() - 86_400_000);
  return d.toDateString() === y.toDateString() ? "Yesterday" : d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
};

export const Svg = ({ d, size = 22, sw = 1.9 }: { d: string[]; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d.map((p) => <path key={p} d={p} />)}</svg>
);

export const I = {
  chat: ["M4 5h16v11H9l-5 4z"],
  close: ["M6 6l12 12M18 6 6 18"],
  down: ["M6 9l6 6 6-6"],
  back: ["M15 5l-7 7 7 7"],
  send: ["M12 19V5", "M6 11l6-6 6 6"],
  home: ["M4 11l8-7 8 7", "M6 10v10h12V10"],
  arrow: ["M9 6l6 6-6 6"],
  help: ["M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7", "M12 17h.01"],
  plus: ["M12 5v14", "M5 12h14"],
};

/** A small tick that draws itself in once. Shown next to "Sent". */
export const Tick = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className="tick-draw shrink-0 text-accent">
    <path d="M2.5 8.5l3.4 3.2L13.5 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
  </svg>
);

export const Avatar = ({ size = 32 }: { size?: number }) => (
  <span style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-bg ring-1 ring-accent/40" aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/logo-sm.png" alt="" width={size} height={size} style={{ width: size * 0.82, height: size * 0.82 }} />
  </span>
);
