import { requireUser, isAdminEmail } from "@/lib/auth";
import Link from "next/link";
import { Ico, dmy } from "@/components/dashboard/ui";
import { ChangePassword } from "@/components/dashboard/ChangePassword";
import { signOutEverywhere } from "./actions";
import { myLicenses, myIndicatorAccess } from "@/lib/db/customer";

export const dynamic = "force-dynamic";

function Card({ title, text, children, label }: { title: string; text?: string; children: React.ReactNode; label: string }) {
  return (
    <section aria-label={label} className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {text && <p className="mb-4 mt-1 text-sm text-muted">{text}</p>}
      {children}
    </section>
  );
}

export default async function Page() {
  const user = await requireUser();
  const email = user.email ?? "";
  const [lics, reqs] = await Promise.all([myLicenses(), myIndicatorAccess()]);
  const initial = (email.charAt(0) || "A").toUpperCase();
  const stats = [
    { label: "Member since", value: dmy(user.created_at) },
    { label: "EA licenses", value: String(lics.length) },
    { label: "Indicator requests", value: String(reqs.length) },
  ];
  return (
    <>
      <div className="mb-6 overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-br from-forest/60 via-bg2 to-bg p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <span className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-sun font-display text-3xl font-bold text-bg shadow-glow" aria-hidden="true">{initial}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-wider text-accent">Your account</p>
            <h1 className="mt-1 truncate font-display text-2xl font-bold sm:text-3xl">{email.split("@")[0]}</h1>
            <p className="truncate text-sm text-muted">{email}</p>
          </div>
          {isAdminEmail(email) && <Link href="/admin" className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-accent/40 px-5 text-sm font-semibold text-accent active:bg-forest/40"><Ico name="user" size={18} />Admin panel</Link>}
        </div>
        <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-line/80 bg-bg/60 px-4 py-3 backdrop-blur">
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="mt-1 font-display text-lg font-semibold">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card label="Profile" title="Sign-in details" text="Licenses and requests are linked to this email. Use the same email you bought with.">
          <dl className="divide-y divide-line text-sm">
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Email</dt><dd className="truncate font-medium">{email}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Sign-in method</dt><dd className="font-medium">Email and password</dd></div>
          </dl>
        </Card>

        <Card label="Quick links" title="Where to go next" text="Shortcuts to the things you use most.">
          <ul className="grid gap-2 sm:grid-cols-2">
            {[["/dashboard/license", "My License"], ["/dashboard/indicator", "Indicator"], ["/dashboard/requests", "TV requests"], ["/dashboard/support", "Support"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="flex min-h-[46px] items-center justify-between rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent/40 active:bg-forest/40">{l}<span className="text-accent" aria-hidden="true">›</span></Link></li>
            ))}
          </ul>
        </Card>

        <div className="lg:col-span-2">
          <Card label="Security" title="Password" text="Use a long, unique password that you do not use anywhere else.">
            <ChangePassword />
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card label="Devices" title="Sessions" text="Lost a phone or used a shared computer? Sign out everywhere, then sign in again.">
            <div className="flex flex-wrap gap-3">
              <form action="/auth/signout" method="post"><button className="inline-flex min-h-[46px] items-center rounded-full bg-red-400/10 px-5 text-sm font-semibold text-red-300 active:bg-red-400/20">Sign out</button></form>
              <form action={signOutEverywhere}><button className="inline-flex min-h-[46px] items-center rounded-full border border-red-400/30 px-5 text-sm font-semibold text-red-300 active:bg-red-400/10">Sign out on all devices</button></form>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
