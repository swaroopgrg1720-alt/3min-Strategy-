import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { PageHead } from "@/components/admin/ui";
import { MacroManager } from "@/components/admin/MacroManager";

export const metadata: Metadata = { title: "Settings | Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <PageHead title="Settings" text="Tools that shape how your team works. Changes apply straight away." />
      <section className="mb-8 rounded-3xl border border-line bg-bg2 p-5 shadow-soft sm:p-7">
        <div className="mb-5">
          <h2 className="font-display text-[20px] font-semibold">Chat macros</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-muted">Saved replies you can insert into a chat in one tap. Use <span className="font-mono text-[13px]">{"{{first_name}}"}</span> to greet the visitor by name.</p>
        </div>
        <MacroManager />
      </section>
    </>
  );
}
