/** Hero illustration: how an evaluation account is watched. Made-up progress, labelled as such. */
const gauges = [
  { label: "Progress to profit target", fill: 62, tone: "bg-accent", note: "Reach the target to pass the stage" },
  { label: "Daily drawdown used", fill: 24, tone: "bg-blue", note: "Resets each trading day" },
  { label: "Maximum drawdown used", fill: 11, tone: "bg-blue", note: "Counts for the whole account" },
];

export function AccountGauges() {
  return (
    <figure className="card !p-6 sm:!p-8" data-reveal>
      <figcaption className="flex items-center justify-between gap-3">
        <span className="font-display text-lg font-semibold">Evaluation account</span>
        <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">Illustration, not a real account</span>
      </figcaption>
      <div className="mt-7 space-y-7">
        {gauges.map((g, i) => (
          <div key={g.label}>
            <p className="text-sm font-semibold">{g.label}</p>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-bg" aria-hidden="true">
              <div className={`gauge-fill h-full rounded-full ${g.tone}`} style={{ width: `${g.fill}%`, animationDelay: `${i * 150}ms` }} />
            </div>
            <p className="mt-2 text-xs text-muted">{g.note}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}
