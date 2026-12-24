import Link from "next/link";
import { site } from "@/lib/config/site";
import { Logo } from "@/components/ui/Logo";
import { SocialIcon } from "@/components/ui/Icons";

const legal = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/risk-disclosure", label: "Risk Disclosure" },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-bg2/60">
      <div className="container-x py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {site.tagline} Simulated forex trading challenges.
            </p>
            <ul className="mt-5 flex gap-3" aria-label="Social links">
              {site.social.map((s) => (
                <li key={s.id}>
                  {s.href ? (
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-muted transition hover:border-accent/50 hover:text-accent">
                      <SocialIcon id={s.id} />
                    </a>
                  ) : (
                    <span title={s.placeholder} aria-label={`${s.label} ${s.placeholder}`} className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-muted/60">
                      <SocialIcon id={s.id} />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Site">
            <p className="eyebrow">Company</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              {site.nav.slice(1).map((n) => (
                <li key={n.href}><Link className="hover:text-ink" href={n.href}>{n.label}</Link></li>
              ))}
              <li><Link className="hover:text-ink" href="/login">Login</Link></li>
              <li><Link className="hover:text-ink" href="/register">Register</Link></li>
              <li><Link className="hover:text-ink" href="/chat">Messages</Link></li>
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="eyebrow">Legal</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              {legal.map((n) => (
                <li key={n.href}><Link className="hover:text-ink" href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-10 border-t border-line pt-6 text-xs leading-relaxed text-muted">
          VEYRA FUNDING offers simulated trading evaluations. Challenge and funded-stage accounts are not live brokerage accounts. Meeting
          the rules is not certain, a challenge fee can be lost, and no profit or payout is guaranteed. Nothing on this site is financial advice.
        </p>
        <p className="mt-3 text-xs text-muted">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
