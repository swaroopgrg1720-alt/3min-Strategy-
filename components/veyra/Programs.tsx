import Link from "next/link";
import { RULE_LABELS, isDraft, programs, ruleValue, showValues, type RuleKey } from "@/lib/config/challenges";

export function DraftNote() {
  if (!isDraft) return null;
  return (
    <p className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-200">
      {showValues
        ? "Development defaults. These figures are placeholders for testing, not approved prices or rules."
        : "Prices and rules have not been published yet. Challenge purchases are not open."}
    </p>
  );
}

const SHORT: RuleKey[] = ["sizes", "price", "target", "daily", "max", "days"];

export function Programs({ full = false }: { full?: boolean }) {
  const keys = full ? (Object.keys(RULE_LABELS) as RuleKey[]) : SHORT;
  return (
    <div className="mt-8 space-y-5">
      <DraftNote />
      <div className="grid gap-5 lg:grid-cols-2">
        {programs.filter((p) => !p.future).map((p) => (
          <article key={p.id} id={p.id} className="card card-hover flex scroll-mt-32 flex-col" data-reveal>
            <h3 className="text-2xl font-bold">{p.name}</h3>
            <p className="mt-2 text-[15px] text-muted">{p.summary}</p>
            <ol className="mt-5 flex flex-wrap gap-2 text-xs font-semibold" aria-label={`${p.name} stages`}>
              {p.stages.map((s, i) => (
                <li key={s} className="rounded-full border border-line bg-forest/40 px-3 py-1 text-ink/90">{i + 1}. {s}</li>
              ))}
            </ol>
            <dl className="mt-5 divide-y divide-line text-sm">
              {keys.map((k) => (
                <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-muted">{RULE_LABELS[k]}</dt>
                  <dd className="text-right font-semibold">{ruleValue(p, k)}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto pt-6">
              <Link href="/register" className="btn btn-primary w-full">Create your account</Link>
              <p className="mt-2 text-center text-xs text-muted">Challenge purchases are not open yet.</p>
            </div>
          </article>
        ))}
      </div>
      {programs.filter((p) => p.future).map((p) => (
        <div key={p.id} className="rounded-2xl border border-dashed border-line p-5" data-reveal>
          <p className="font-semibold">{p.name} <span className="ml-2 rounded-full border border-line px-2 py-0.5 text-xs text-muted">Later</span></p>
          <p className="mt-1 text-sm text-muted">{p.summary}</p>
        </div>
      ))}
    </div>
  );
}
