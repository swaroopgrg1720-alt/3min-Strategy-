import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { PageHead, panelCls } from "@/components/admin/ui";
import { MacroManager } from "@/components/admin/MacroManager";

export const metadata: Metadata = { title: "Settings | Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <PageHead eyebrow="Workspace" title="Settings" text="Tools that shape how your team works. Changes apply straight away." />
      <section className={`mb-8 ${panelCls}`}>
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Chat macros</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">Saved replies you can insert into a chat in one tap. Use <span className="rounded bg-bg px-1.5 py-0.5 font-mono text-[13px]">{"{{first_name}}"}</span> to greet the visitor by name.</p>
        </div>
        <MacroManager />
      </section>
    </>
  );
}
