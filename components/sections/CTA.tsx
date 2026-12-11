import Link from "next/link";

export function CTA({ title = "Ready to get started?", text = "Choose monthly or lifetime access and pay with cryptocurrency.", label = "Get Started", href = "/pricing" }: { title?: string; text?: string; label?: string; href?: string }) {
  return (
    <section className="section">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-forest/50 via-bg2 to-bg2 px-6 py-14 text-center sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[70%] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
          <h2 className="relative text-2xl font-bold tracking-tight sm:text-4xl">{title}</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-muted">{text}</p>
          <Link href={href} className="btn btn-primary relative mt-7">{label}</Link>
          <p className="relative mt-4 text-xs text-muted">Trading involves risk. Test on a demo account first.</p>
        </div>
      </div>
    </section>
  );
}
