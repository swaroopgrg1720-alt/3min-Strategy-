import { strategyLayers, strategyNote, strategyOutcome } from "@/lib/config/strategy";

/** The three layers behind every setup, plus what happens next (EA trades, indicator shows levels). */
export function StrategySteps({ variant }: { variant: "ea" | "indicator" }) {
  const outcome = strategyOutcome[variant];
  return (
    <div>
      <ol className="mt-10 grid gap-5 md:grid-cols-3">
        {strategyLayers.map((s) => (
          <li key={s.n} className="card relative" data-reveal>
            <span className="text-3xl font-bold text-accent/60">{s.n}</span>
            <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="card mt-5 border-accent/30 bg-forest/20" data-reveal>
        <p className="text-sm font-semibold text-accent">The result</p>
        <h3 className="mt-2 text-lg font-semibold">{outcome.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{outcome.text}</p>
      </div>
      <p className="mt-5 text-xs leading-relaxed text-muted">{strategyNote}</p>
    </div>
  );
}
