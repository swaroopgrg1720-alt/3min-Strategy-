import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForms } from "@/components/auth/AdminLoginForms";
import { getUser, isAdminEmail } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const need = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "ADMIN_EMAILS"];
  const missing = need.filter((k) => !process.env[k]?.trim());
  const configured = missing.length === 0;
  if (configured) {
    const user = await getUser();
    if (user && isAdminEmail(user.email)) redirect("/admin");
  }
  return (
    <section className="flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-line bg-bg2 p-6 shadow-lg shadow-black/20 sm:p-8">
          <div className="mb-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/40 bg-forest/40 text-accent" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>
            </span>
            <h1 className="mt-5 text-2xl font-bold tracking-tight">Admin sign in</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">Owner access to licenses, orders, customers and downloads.</p>
          </div>
          {configured ? <AdminLoginForms /> : (
            <p role="status" className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-300">
              Not configured. Missing in Vercel: {missing.join(", ")}. Add them under Settings, then Environment Variables, and redeploy.
            </p>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted">Only accounts listed as admins can sign in.</p>
      </div>
    </section>
  );
}
