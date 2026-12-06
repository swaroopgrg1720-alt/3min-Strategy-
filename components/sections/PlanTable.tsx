import Link from "next/link";
import type { ReactNode } from "react";
import { IconCheck } from "@/components/ui/Icons";

export const Included = () => (
  <span className="inline-flex items-center gap-1.5 font-medium text-accent"><IconCheck width={15} height={15} />Included</span>
);

export type PlanRow = { label: string; monthly: ReactNode; lifetime: ReactNode };

/** One comparison table for a product: logo header, plan columns, and a purchase action per plan. */
export function PlanTable({
  mark,
  name,
  rows,
  monthlyHref,
  lifetimeHref,
}: {
  mark: ReactNode;
  name: string;
  rows: PlanRow[];
  monthlyHref: string;
  lifetimeHref: string;
}) {
  return (
    <div className="mt-12 overflow-x-auto rounded-3xl border border-line bg-bg2/70">
      <table className="w-full min-w-[420px] border-separate border-spacing-0 text-left text-[15px]">
        <caption className="sr-only">{name}: monthly and lifetime plans compared</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[36%] px-5 pb-4 pt-6 align-bottom">
              <span className="flex items-center gap-3">
                {mark}
                <span className="font-display text-base font-semibold leading-tight">{name}</span>
              </span>
            </th>
            <th scope="col" className="px-4 pb-4 pt-6 align-bottom font-semibold text-accent">Monthly</th>
            <th scope="col" className="px-4 pb-4 pt-6 align-bottom font-semibold text-blue">Lifetime</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-line">
            <th scope="row" className="px-5 py-5 font-medium text-muted">Price</th>
            <td className="px-4 py-5 font-display text-2xl font-bold">{rows[0]?.monthly}</td>
            <td className="px-4 py-5 font-display text-2xl font-bold">{rows[0]?.lifetime}</td>
          </tr>
          {rows.slice(1).map((r) => (
            <tr key={r.label} className="border-t border-line">
              <th scope="row" className="px-5 py-4 align-top font-medium text-muted">{r.label}</th>
              <td className="px-4 py-4 align-top">{r.monthly}</td>
              <td className="px-4 py-4 align-top">{r.lifetime}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-line">
            <th scope="row" className="px-5 py-5"><span className="sr-only">Buy</span></th>
            <td className="px-4 py-5"><Link href={monthlyHref} className="btn btn-ghost !min-h-[44px] w-full !px-3 !text-sm">Get monthly</Link></td>
            <td className="px-4 py-5"><Link href={lifetimeHref} className="btn btn-primary !min-h-[44px] w-full !px-3 !text-sm">Get lifetime</Link></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
