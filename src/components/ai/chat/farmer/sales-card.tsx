import type { Sales } from "@/lib/farmer-chat";
import { taka } from "@/lib/types";
import { panel } from "../look";

export function SalesCard({ sales }: { sales: Sales }) {
  const rows = [
    ["Last 7 days", sales.week],
    ["Last 30 days", sales.month],
    ["All time", sales.total],
  ] as const;
  return (
    <section aria-label="Your sales" className={panel}>
      <h2 className="border-b px-3 py-2 text-sm font-bold">Your sales</h2>
      <dl className="px-3 py-1.5">
        {rows.map(([name, amount]) => (
          <div key={name} className="flex justify-between gap-3 py-0.5 text-sm">
            <dt>{name}</dt>
            <dd className="font-bold">{taka(amount)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
