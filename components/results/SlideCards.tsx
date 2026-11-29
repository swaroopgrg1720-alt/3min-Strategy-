"use client";
import { useRef, useState } from "react";
import type { Slide } from "@/lib/config/results";

export function SlideCards({ slides }: { slides: Slide[] }) {
  const box = useRef<HTMLUListElement>(null);
  const [i, setI] = useState(0);
  const go = (to: number) => {
    const el = box.current; if (!el) return;
    const k = Math.max(0, Math.min(slides.length - 1, to));
    (el.children[k] as HTMLElement | undefined)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    setI(k);
  };
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div>
      <ul ref={box} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(e) => { const el = e.currentTarget; const w = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1; setI(Math.round(el.scrollLeft / (w + 16))); }}>
        {slides.map((s, k) => (
          <li key={s.title} className="card min-w-[85%] snap-start sm:min-w-[45%] lg:min-w-[32%]">
            <p className="font-mono text-sm text-accent">{pad(k + 1)}</p>
            <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted">{s.text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between">
        <p className="font-mono text-sm text-muted">{pad(Math.min(i + 1, slides.length))} / {pad(slides.length)}</p>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous" onClick={() => go(i - 1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition hover:border-accent/50 active:bg-forest/40">‹</button>
          <button type="button" aria-label="Next" onClick={() => go(i + 1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition hover:border-accent/50 active:bg-forest/40">›</button>
        </div>
      </div>
    </div>
  );
}
