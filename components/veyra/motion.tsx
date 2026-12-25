"use client";
import { useEffect, useRef, useState } from "react";
import { usd } from "@/lib/challenges/shared";

/** A dollar amount that counts to its new value. Screen readers get the final figure only. */
export function Money({ value, className, testId }: { value: number; className?: string; testId?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = value; setShown(value); return; }
    const start = from.current;
    const t0 = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 450);
      const v = k === 1 ? value : Math.round(start + (value - start) * (1 - Math.pow(1 - k, 3)));
      from.current = v;
      setShown(v);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <>
      <span aria-hidden="true" className={`tabular-nums ${className ?? ""}`}>{usd(shown)}</span>
      <span className="sr-only" data-testid={testId}>{usd(value)}</span>
    </>
  );
}

/** A row of radio buttons with a highlight that slides to the chosen one. */
export function Segmented<T extends string | number>({ name, label, options, value, onChange }: {
  name: string; label: string; options: { value: T; label: string; full?: string }[]; value: T; onChange: (v: T) => void;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{label}</legend>
      <div className="relative grid grid-flow-col auto-cols-fr rounded-full border border-line bg-bg/80 p-1">
        <span aria-hidden="true" className="seg-thumb" style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }} />
        {options.map((o) => (
          <label key={o.value} htmlFor={`${name}-${o.value}`} className="relative z-10 cursor-pointer">
            <input id={`${name}-${o.value}`} type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span className="flex min-h-[44px] items-center justify-center rounded-full px-1 text-center text-[13px] font-semibold text-muted transition-colors duration-300 peer-checked:text-bg peer-focus-visible:ring-2 peer-focus-visible:ring-sun sm:px-3 sm:text-sm">
              <span aria-hidden={o.full ? true : undefined}>{o.label}</span>
              {o.full && <span className="sr-only">{o.full}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const sizeLabel = (n: number) => `$${n / 1000}K`;
