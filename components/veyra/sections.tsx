import Link from "next/link";
import { faqs, reasons, ruleTopics, steps } from "./content";

export function Steps() {
  return (
    <ol className="mt-10 grid gap-4 md:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="card card-hover" data-reveal>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-bg">{i + 1}</span>
          <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function Reasons() {
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-2">
      {reasons.map((r) => (
        <article key={r.title} className="card card-hover" data-reveal>
          <h3 className="text-lg font-semibold">{r.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{r.text}</p>
        </article>
      ))}
    </div>
  );
}

export function RuleTopics() {
  return (
    <dl className="mt-10 grid gap-x-10 md:grid-cols-2">
      {ruleTopics.map((r) => (
        <div key={r.title} className="border-t border-line py-5" data-reveal>
          <dt className="font-display text-lg font-semibold">{r.title}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Faqs({ limit }: { limit?: number }) {
  return (
    <div className="mt-10 divide-y divide-line rounded-2xl border border-line bg-bg2/60">
      {faqs.slice(0, limit).map((f) => (
        <details key={f.q} className="group px-5 py-4 sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
            {f.q}
            <span aria-hidden="true" className="text-accent transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function StartCta() {
  return (
    <section className="section">
      <div className="container-x">
        <div className="rounded-3xl border border-accent/30 bg-gradient-to-br from-forest/70 via-bg2 to-bg2 px-6 py-14 text-center sm:px-12" data-reveal>
          <h2 className="text-2xl font-bold sm:text-4xl">Trade with purpose. Earn your potential.</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">Read the programmes and rules, then create your account.</p>
          <Link href="/challenges" className="btn btn-primary mt-7">Start Your Challenge</Link>
          <p className="mt-4 text-xs text-muted">Simulated trading. A challenge fee can be lost if the rules are not met.</p>
        </div>
      </div>
    </section>
  );
}
