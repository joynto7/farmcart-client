"use client";

import { ChartColumn } from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { card, cardTitle } from "@/lib/look";
import type { Order } from "@/lib/orders";
import { taka } from "@/lib/types";

const ranges = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "3M", days: 90 },
  { label: "1Y", days: 365 },
];
const DAY = 86_400_000;

/** Money in paid orders on each of the last `days` days, oldest first. */
function dailySales(orders: Order[], days: number) {
  const tomorrow = new Date();
  tomorrow.setHours(24, 0, 0, 0);
  const sales = Array.from({ length: days }, (_, index) => ({
    day: new Date(tomorrow.getTime() - (days - index) * DAY).toLocaleDateString(
      "en-US",
      { month: "short", day: "2-digit" },
    ),
    total: 0,
  }));
  let before = 0; // the same length of time just before, to compare with
  for (const order of orders) {
    for (const payment of order.payments) {
      if (payment.status !== "PAID") continue;
      const age = Math.floor(
        (tomorrow.getTime() - Date.parse(payment.createdAt)) / DAY,
      );
      const day = sales[days - 1 - age];
      if (day) day.total += payment.amount;
      else if (age < days * 2) before += payment.amount;
    }
  }
  return { sales, before };
}

/** Earnings for a farmer, spending for a customer. */
export function MoneyChart({
  orders,
  title,
  totalLabel,
}: {
  orders: Order[];
  title: string;
  totalLabel: string;
}) {
  const [days, setDays] = useState(30);
  const { sales, before } = dailySales(orders, days);
  const total = sales.reduce((sum, day) => sum + day.total, 0);
  // With nothing earlier to compare with, there is no percentage to show.
  const change = before ? Math.round(((total - before) / before) * 100) : 0;

  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={cardTitle}>
          <ChartColumn className="size-5 text-primary" aria-hidden />
          {title}
        </h2>
        <div className="flex rounded-lg border border-line p-0.5">
          {ranges.map((range) => (
            <button
              key={range.label}
              type="button"
              aria-pressed={days === range.days}
              onClick={() => setDays(range.days)}
              className={`h-9 rounded-md px-3 text-xs font-semibold ${days === range.days ? "bg-mint text-green-ink" : ""}`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-6">
        <p>
          <strong className="block text-2xl">{taka(total)}</strong>
          <span className="text-sm text-muted-foreground">{totalLabel}</span>
        </p>
        <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-green-ink">
          {change < 0 ? "↓" : "↑"} {Math.abs(change)}%
        </span>
      </div>
      <div className="mt-3 h-40">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 600, height: 160 }}
        >
          <AreaChart data={sales} margin={{ left: -14, right: 8, top: 6 }}>
            <CartesianGrid vertical={false} strokeDasharray="4" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              fontSize={13}
              minTickGap={60}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              fontSize={13}
              allowDecimals={false}
              // An empty chart still needs a scale.
              domain={[0, (max: number) => Math.max(max, 750)]}
            />
            <Tooltip formatter={(value) => [taka(Number(value)), totalLabel]} />
            <Area
              type="monotone"
              dataKey="total"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="var(--primary)"
              fillOpacity={0.12}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
