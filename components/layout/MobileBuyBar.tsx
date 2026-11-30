"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Phone-only bar that appears after the hero scrolls away. Hidden on app pages. */
export function MobileBuyBar() {
  const path = usePathname() ?? "/";
  const [show, setShow] = useState(false);
  const ind = path.startsWith("/indicator");
  const hidden = path.startsWith("/checkout") || path.startsWith("/dashboard") || path.startsWith("/admin") || path.startsWith("/login") || path.startsWith("/preview");
  useEffect(() => {
    const on = () => setShow(window.scrollY > 500);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (hidden) return null;
  return (
    <div className={`fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-2xl border border-accent/30 bg-bg/95 p-3 shadow-glow backdrop-blur transition duration-300 md:hidden ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`} aria-hidden={!show}>
      <p className="text-sm font-semibold">{ind ? "TradingView Indicator" : "3MIN SCALP EA"}</p>
      <Link href={ind ? "/indicator#pricing" : "/pricing"} className="btn btn-primary !min-h-[44px] !px-5 !py-2 !text-sm">Get access</Link>
    </div>
  );
}
