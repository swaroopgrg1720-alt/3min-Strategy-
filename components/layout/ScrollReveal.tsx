"use client";

import { useEffect } from "react";

/**
 * Scroll-triggered reveal for every [data-reveal] element on the public site.
 * Elements fade and rise in as they enter the viewport, with a short stagger between siblings.
 * Content stays visible when JavaScript is off, and motion is skipped when the visitor prefers reduced motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;

    const root = document.documentElement;
    root.classList.add("js-reveal");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.add("is-in");
          io.unobserve(el);
          // Clear the stagger delay once the reveal is done, so hover transitions stay instant.
          window.setTimeout(() => { el.style.transitionDelay = ""; }, 1200);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    const seen = new WeakSet<HTMLElement>();
    const watch = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const siblings = el.parentElement
          ? Array.from(el.parentElement.children).filter((c) => c.hasAttribute("data-reveal"))
          : [];
        el.style.transitionDelay = `${Math.min(Math.max(0, siblings.indexOf(el)), 6) * 80}ms`;
        io.observe(el);
      });
    };
    watch();
    // Page content often arrives after the address changes (server pages show a spinner first), so keep watching for it.
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { mo.disconnect(); io.disconnect(); };
  }, []);

  return null;
}
