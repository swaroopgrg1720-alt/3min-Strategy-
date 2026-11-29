import { SectionHeading } from "@/components/ui/SectionHeading";
import { CountUp } from "./CountUp";
import { SlideCards } from "./SlideCards";
import type { ResultsData } from "@/lib/config/results";

/** Shows only what has data. With no stats and no slides it renders nothing. */
export function ResultsSection({ data, id = "results", preview = false }: { data: ResultsData; id?: string; preview?: boolean }) {
  if (data.stats.length === 0 && data.slides.length === 0) return null;
  return (
    <section id={id} className="section scroll-mt-32"><div className="container-x">
      <SectionHeading title={data.heading} text={data.method || undefined} />
      {preview && <p className="mt-4 inline-block rounded-full border border-sun/40 bg-sun/10 px-3 py-1 text-xs text-sun">Placeholder numbers for looks only</p>}
      {data.stats.length > 0 && (
        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {data.stats.map((s) => (
            <div key={s.label} className="card transition hover:-translate-y-0.5 hover:border-accent/40">
              <dd className="font-display text-3xl font-bold text-accent sm:text-4xl"><CountUp value={s.value} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} /></dd>
              <dt className="mt-1 text-sm text-ink">{s.label}</dt>
              {s.hint && <p className="mt-1 text-xs text-muted">{s.hint}</p>}
            </div>
          ))}
        </dl>
      )}
      {data.slides.length > 0 && <div className="mt-10"><SlideCards slides={data.slides} /></div>}
      <p className="mt-6 text-xs leading-relaxed text-muted">Past performance and historical or backtested results do not guarantee future results. Trading involves substantial risk.</p>
    </div></section>
  );
}
