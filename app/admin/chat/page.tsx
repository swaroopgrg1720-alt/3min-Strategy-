import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { PageHead } from "@/components/admin/ui";
import { ChatConsole } from "@/components/admin/ChatConsole";

export const metadata: Metadata = { title: "Live chat | Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ thread?: string }> }) {
  const sp = await searchParams;
  await requireAdmin();
  const id = sp.thread && /^[0-9a-f-]{36}$/i.test(sp.thread) ? sp.thread : undefined;
  return (
    <>
      <PageHead eyebrow="Support" title="Live chat" text="Conversations started from the chat widget on your website. Replies appear instantly for the visitor." />
      <details className="mb-5 rounded-2xl border border-line bg-bg2 px-5 py-4 text-sm text-muted">
        <summary className="cursor-pointer font-semibold text-ink">Use this chat as an app on your phone</summary>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 leading-relaxed">
          <li>Open this page in Chrome on your Android phone.</li>
          <li>Tap the menu (three dots) at the top right.</li>
          <li>Tap "Install app" or "Add to Home screen".</li>
        </ol>
        <p className="mt-3 leading-relaxed">It opens full screen from your home screen. You still sign in with your admin account.</p>
      </details>
      <ChatConsole initialId={id} />
    </>
  );
}
