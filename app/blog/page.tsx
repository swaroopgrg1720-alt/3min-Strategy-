import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/SectionHeading";
import { CTA } from "@/components/sections/CTA";
import { sortedPosts } from "@/lib/config/blog";

export const metadata: Metadata = {
  title: "Learn: trading basics and setup guides",
  alternates: { canonical: "/blog" },
  description: "Plain-language articles on risk, trading costs, demo testing and running MetaTrader 5. Educational only, no profit claims.",
};

const d = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Learn" title="Trading basics, explained plainly" text="Short guides on risk, costs, testing and setup. Educational only, with no profit claims." />
      <section className="section pt-0">
        <div className="container-x grid gap-5 md:grid-cols-2">
          {sortedPosts().map((p, i) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="card card-hover group flex flex-col" data-reveal>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-semibold text-accent">{p.tag}</span>
                <span className="text-muted">{p.minutes} min read</span>
              </div>
              <h2 className="mt-5 text-xl font-bold leading-snug sm:text-2xl">{p.title}</h2>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{p.excerpt}</p>
              <p className="mt-6 flex items-center justify-between text-sm">
                <time dateTime={p.date} className="text-muted">{d(p.date)}</time>
                <span className="font-semibold text-blue transition group-hover:translate-x-0.5">Read →</span>
              </p>
              {i === 0 && <span className="sr-only">Latest article</span>}
            </Link>
          ))}
        </div>
      </section>
      <CTA />
    </>
  );
}
