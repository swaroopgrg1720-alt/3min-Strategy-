import Link from "next/link";
import { requireUser, isAdminEmail } from "@/lib/auth";
import { Ico, dmy, type IconName } from "@/components/dashboard/ui";
import { ChangePassword } from "@/components/dashboard/ChangePassword";
import { saveProfile } from "./actions";

export const dynamic = "force-dynamic";

const TABS = [
  { id: "account", label: "Account", icon: "user" },
  { id: "security", label: "Security", icon: "key" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function Panel({ label, icon, title, text, children }: { label: string; icon: IconName; title: string; text?: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="rounded-3xl border border-line bg-gradient-to-b from-bg2/70 to-bg p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-forest/50 text-accent"><Ico name={icon} size={20} /></span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {text && <p className="mt-0.5 text-sm text-muted">{text}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string; err?: string }> }) {
  const { tab, saved, err } = await searchParams;
  const active: TabId = (TABS.find((t) => t.id === tab)?.id ?? "account") as TabId;
  const user = await requireUser();
  const email = user.email ?? "";
  const initial = (email.charAt(0) || "A").toUpperCase();
  const meta = (user.user_metadata ?? {}) as { full_name?: string; phone?: string; country?: string };

  return (
    <>
      <div className="relative mb-6 overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-br from-forest/70 via-bg2 to-bg p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-sun font-display text-3xl font-bold text-bg shadow-glow" aria-hidden="true">{initial}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-[0.2em] text-accent">Settings</p>
            <h1 className="mt-1 truncate font-display text-2xl font-bold sm:text-3xl">{meta.full_name || email.split("@")[0]}</h1>
            <p className="truncate text-sm text-muted">{email}</p>
          </div>
          {isAdminEmail(email) && <Link href="/admin" className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-accent/40 px-5 text-sm font-semibold text-accent active:bg-forest/40"><Ico name="user" size={18} />Admin panel</Link>}
        </div>
      </div>

      <nav aria-label="Settings sections" className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-line bg-bg2/60 p-1.5">
        {TABS.map((t) => {
          const on = t.id === active;
          return (
            <Link key={t.id} href={`/dashboard/settings?tab=${t.id}`} aria-current={on ? "page" : undefined} className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${on ? "bg-accent text-bg" : "text-muted hover:text-ink"}`}>
              <Ico name={t.icon} size={16} />{t.label}
            </Link>
          );
        })}
      </nav>

      {active === "account" && (
        <div className="grid gap-5 lg:grid-cols-2">
          {saved === "1" && <p role="status" className="lg:col-span-2 rounded-2xl border border-accent/30 bg-accent/10 px-5 py-3 text-sm text-accent">Your details are saved.</p>}
          {err && <p role="alert" className="lg:col-span-2 rounded-2xl border border-red-400/30 bg-red-400/10 px-5 py-3 text-sm text-red-300">{err === "name" ? "Please enter at least 2 letters for your name." : err === "phone" ? "That phone number does not look right. Use digits, spaces, + or brackets." : "Could not save. Please try again."}</p>}

          <Panel label="Personal details" icon="user" title="Your details" text="Shown on your account. Your email is your sign-in and cannot be changed here.">
            <form action={saveProfile} className="grid gap-4">
              <label className="grid gap-1.5 text-sm text-muted">Full name
                <input name="full_name" defaultValue={meta.full_name ?? ""} maxLength={60} autoComplete="name" className="rounded-xl border border-line bg-bg px-4 py-3 text-base text-ink" />
              </label>
              <label className="grid gap-1.5 text-sm text-muted">Phone (optional)
                <input name="phone" defaultValue={meta.phone ?? ""} maxLength={20} inputMode="tel" autoComplete="tel" placeholder="+977 98…" className="rounded-xl border border-line bg-bg px-4 py-3 text-base text-ink" />
              </label>
              <label className="grid gap-1.5 text-sm text-muted">Country (optional)
                <input name="country" defaultValue={meta.country ?? ""} maxLength={60} autoComplete="country-name" className="rounded-xl border border-line bg-bg px-4 py-3 text-base text-ink" />
              </label>
              <label className="grid gap-1.5 text-sm text-muted">Email
                <input value={email} readOnly className="rounded-xl border border-line bg-bg2/60 px-4 py-3 text-base text-muted" />
              </label>
              <button className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-bg active:scale-[0.99]">Save details</button>
            </form>
          </Panel>

          <Panel label="Account" icon="box" title="Account overview" text="Your membership at a glance.">
            <dl className="divide-y divide-line rounded-2xl border border-line bg-bg text-sm">
              <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-muted">Member since</dt><dd className="font-medium">{dmy(user.created_at)}</dd></div>
              <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-muted">Sign-in method</dt><dd className="font-medium">Email and password</dd></div>
            </dl>
          </Panel>
        </div>
      )}

      {active === "security" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel label="Password" icon="key" title="Change password" text="Use a long, unique password you do not use anywhere else.">
            <ChangePassword />
          </Panel>
        </div>
      )}
    </>
  );
}
