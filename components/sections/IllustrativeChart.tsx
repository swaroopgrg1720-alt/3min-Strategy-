/**
 * A decorative, animated sample drawing used to explain the layout of a chart.
 * It is not market data and shows no results. The label says so on the page.
 */
const LINE = "M0 150 C40 140 60 120 90 128 S150 170 180 150 S240 96 270 110 S330 60 360 74 S420 40 450 58 S500 20 540 34";

export function IllustrativeChart() {
  return (
    <figure className="card overflow-hidden p-0" data-reveal>
      <style>{`
        @keyframes ill-draw { to { stroke-dashoffset: 0; } }
        @keyframes ill-fade { to { opacity: 1; } }
        @keyframes ill-pulse { 0%, 100% { r: 4; opacity: 1; } 50% { r: 9; opacity: 0.35; } }
        .ill-line { stroke-dasharray: 1; stroke-dashoffset: 1; animation: ill-draw 3.2s ease-out 0.2s forwards; }
        .ill-level { opacity: 0; animation: ill-fade 0.6s ease-out forwards; }
        .ill-level-1 { animation-delay: 1.6s; }
        .ill-level-2 { animation-delay: 2s; }
        .ill-level-3 { animation-delay: 2.4s; }
        .ill-dot { animation: ill-pulse 1.8s ease-in-out 3.4s infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ill-line { stroke-dashoffset: 0; animation: none; }
          .ill-level { opacity: 1; animation: none; }
          .ill-dot { animation: none; }
        }
      `}</style>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <p className="text-sm font-semibold">Chart layout example</p>
        <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">Illustration</span>
      </div>
      <svg viewBox="0 0 560 200" className="block h-auto w-full" role="img" aria-label="Animated illustration of a chart with an example entry, stop loss and target. It is not real data.">
        {[40, 80, 120, 160].map((y) => (<line key={y} x1="0" x2="560" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.08" />))}
        <line className="ill-level ill-level-1" x1="0" x2="560" y1="112" y2="112" stroke="#3DA5FF" strokeDasharray="6 6" strokeWidth="1.2" />
        <line className="ill-level ill-level-2" x1="0" x2="560" y1="150" y2="150" stroke="#ef6b6b" strokeDasharray="6 6" strokeWidth="1.2" />
        <line className="ill-level ill-level-3" x1="0" x2="560" y1="34" y2="34" stroke="#00E59B" strokeDasharray="6 6" strokeWidth="1.2" />
        <path className="ill-line" pathLength={1} d={LINE} fill="none" stroke="#00E59B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="ill-dot" cx="540" cy="34" r="4" fill="#00E59B" />
        <g className="ill-level ill-level-1" fontSize="11" fill="#3DA5FF"><text x="12" y="104">Example entry</text></g>
        <g className="ill-level ill-level-2" fontSize="11" fill="#ef6b6b"><text x="12" y="142">Example stop loss</text></g>
        <g className="ill-level ill-level-3" fontSize="11" fill="#00E59B"><text x="12" y="26">Example target</text></g>
      </svg>
      <figcaption className="border-t border-line px-5 py-4 text-sm leading-relaxed text-muted">
        This is a made-up line that shows where entry, stop loss and target levels usually sit on a chart. It is not real prices, trades or results.
      </figcaption>
    </figure>
  );
}
