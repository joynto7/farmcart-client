"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";
import type { OrderStatus } from "@/lib/orders";
import { taka } from "@/lib/types";
import { outline } from "../look";

/** The same numbers, and cache, as the farmer's dashboard. */
export const useFarmerStats = () =>
  useQuery({
    queryKey: ["stats"],
    queryFn: () =>
      api<{
        ordersByStatus: Partial<Record<OrderStatus, number>>;
        soldThisWeek: number;
        products: number;
      }>("/stats/farmer"),
  }).data;

export function FarmNumbers() {
  const stats = useFarmerStats();
  const numbers = [
    ["To approve", stats && (stats.ordersByStatus.PAID ?? 0)],
    ["To complete", stats && (stats.ordersByStatus.APPROVED ?? 0)],
    ["Sold this week", stats && taka(stats.soldThisWeek)],
    ["Products", stats?.products],
  ] as const;
  return (
    <dl className="grid grid-cols-2 gap-2">
      {numbers.map(([name, value]) => (
        <div
          key={name}
          className="flex flex-col rounded-2xl border bg-card px-3 py-2 leading-snug"
        >
          <dt className="text-xs text-muted-foreground">{name}</dt>
          <dd className="text-lg font-bold">{value ?? "…"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The right-hand column on a computer. */
export function FarmerColumn() {
  return (
    <aside
      aria-label="Your farm"
      className="flex w-95 shrink-0 flex-col gap-2.5 overflow-y-auto border-l bg-card p-3"
    >
      <h2 className="text-sm font-bold">Your farm</h2>
      <FarmNumbers />
      <Link href="/dashboard/farmer" className={outline}>
        Open dashboard
      </Link>
    </aside>
  );
}
