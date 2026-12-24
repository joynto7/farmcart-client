"use client";

import { useQuery } from "@tanstack/react-query";
import { Package, ShoppingCart, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { LoadError, Loading, RoleOnly, Stats } from "@/components/dashboard/ui";
import { PageHero } from "@/components/shop/page-hero";
import { api } from "@/lib/api";
import { card, cardTitle, look } from "@/lib/look";
import { type OrderStatus, statuses } from "@/lib/orders";
import { taka, type User } from "@/lib/types";

type AdminStats = {
  ordersByStatus: Partial<Record<OrderStatus, number>>;
  totalSales: number;
  usersByRole: Partial<Record<User["role"], number>>;
  products: number;
  refundsDue: number;
};

const sum = (counts: Partial<Record<string, number>>) =>
  Object.values(counts).reduce<number>((all, value) => all + (value ?? 0), 0);

function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const top = Math.max(1, ...rows.map(([, value]) => value));
  return (
    <section className={`${card} flex flex-col gap-4`}>
      <h2 className={cardTitle}>{title}</h2>
      <ul className="flex flex-col gap-3">
        {rows.map(([name, value]) => (
          <li
            key={name}
            className="grid grid-cols-[120px_minmax(0,1fr)_32px] items-center gap-2.5 text-sm"
          >
            <span>{name}</span>
            <span
              aria-hidden="true"
              className="h-2.5 overflow-hidden rounded-full bg-sage"
            >
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${(value * 100) / top}%` }}
              />
            </span>
            <strong className="text-right">{value}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Content() {
  const { data, error } = useQuery({
    queryKey: ["stats"],
    queryFn: () => api<AdminStats>("/stats/admin"),
  });
  if (error) return <LoadError error={error} />;
  if (!data) return <Loading />;

  return (
    <>
      <PageHero
        title="Admin overview"
        text="The whole marketplace at a glance."
      />
      {data.refundsDue > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-blush px-5 py-4">
          <span>
            <strong>
              {data.refundsDue === 1
                ? "1 payment needs"
                : `${data.refundsDue} payments need`}{" "}
              a refund.
            </strong>{" "}
            Send it from the SSLCommerz panel.
          </span>
          <Link
            href="/dashboard/admin/payments?status=REFUND_DUE"
            className={look.primary}
          >
            View refunds
          </Link>
        </div>
      )}
      <Stats
        cards={[
          {
            icon: Wallet,
            title: "Total sales",
            value: taka(data.totalSales),
            note: "Verified payments",
          },
          {
            icon: Users,
            title: "Users",
            value: sum(data.usersByRole),
            note: "All roles",
          },
          {
            icon: Package,
            title: "Products",
            value: data.products,
            note: "Listed now",
          },
          {
            icon: ShoppingCart,
            title: "Orders",
            value: sum(data.ordersByStatus),
            note: "All time",
          },
        ]}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
        <Bars
          title="Orders by status"
          rows={(Object.keys(statuses) as OrderStatus[]).map((status) => [
            statuses[status].label,
            data.ordersByStatus[status] ?? 0,
          ])}
        />
        <Bars
          title="Users by role"
          rows={[
            ["Customers", data.usersByRole.CUSTOMER ?? 0],
            ["Farmers", data.usersByRole.FARMER ?? 0],
            ["Admins", data.usersByRole.ADMIN ?? 0],
          ]}
        />
      </div>
    </>
  );
}

export function Overview() {
  return <RoleOnly account="ADMIN">{() => <Content />}</RoleOnly>;
}
