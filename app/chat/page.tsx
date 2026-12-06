import type { Metadata } from "next";
import { FullChat } from "@/components/chat/FullChat";

export const metadata: Metadata = {
  title: "Messages",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="section pt-28 sm:pt-32">
      <div className="container-x max-w-5xl">
        <p className="eyebrow">Messages</p>
        <h1 className="mt-3 font-display text-[30px] font-semibold leading-tight tracking-tight text-ink sm:text-[36px]">Your conversation</h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">Everything you have sent and received, in one place. Help topics sit beside the chat.</p>
        <div className="mt-8">
          <FullChat />
        </div>
      </div>
    </section>
  );
}
