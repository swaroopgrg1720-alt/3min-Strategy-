import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, posts } from "@/lib/config/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article not found" };
  return { title: post.title, description: post.excerpt, alternates: { canonical: `/blog/${post.slug}` } };
}

const d = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  return (
    <article className="section pt-10 sm:pt-16">
      <div className="container-x max-w-3xl">
        <Link href="/blog" className="text-sm font-semibold text-blue">← All articles</Link>
        <p className="eyebrow mt-6">{post.tag}</p>
        <h1 className="mt-4 text-[2rem] font-bold leading-[1.15] sm:text-4xl">{post.title}</h1>
        <p className="mt-4 text-sm text-muted">
          <time dateTime={post.date}>{d(post.date)}</time> · {post.minutes} min read
        </p>
        <div className="mt-8 space-y-5 text-[17px] leading-[1.8] text-muted">
          {post.body.map((b, i) => (
            <div key={i} className="space-y-4">
              {b.h && <h2 className="pt-3 text-xl font-bold text-ink sm:text-2xl">{b.h}</h2>}
              {b.p && <p>{b.p}</p>}
              {b.ul && (
                <ul className="list-disc space-y-2 pl-6">
                  {b.ul.map((li) => <li key={li}>{li}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
        <aside className="mt-12 rounded-3xl border border-blue/30 bg-gradient-to-br from-blue/10 via-bg2 to-accent/5 p-6 sm:p-8">
          <h2 className="text-lg font-bold">Ready to see the product?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Read the documentation first, then test on a demo account. Nothing here is a promise of results.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href="/documentation" className="btn btn-primary">Read the documentation</Link>
            <Link href="/features" className="btn btn-ghost">See the features</Link>
          </div>
        </aside>
        <p className="mt-8 text-xs leading-relaxed text-muted">Educational content only, not financial advice. Trading involves substantial risk of loss.</p>
      </div>
    </article>
  );
}
