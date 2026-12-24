"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CircleCheck,
  Heart,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  User,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  useOrderActions,
  useOrderStats,
} from "@/components/customer/use-orders";
import {
  LoadError,
  Loading,
  RoleOnly,
  Stats,
  StatusBadge,
  Table,
} from "@/components/dashboard/ui";
import { MoneyChart } from "@/components/shop/money-chart";
import { PageHero } from "@/components/shop/page-hero";
import { ProductImage } from "@/components/site/product-image";
import { useCart } from "@/lib/cart";
import { getAllMyOrders } from "@/lib/farmer-data";
import { card, cardTitle, cell, look, textLink } from "@/lib/look";
import { date, itemSummary, type Order } from "@/lib/orders";
import { taka } from "@/lib/types";

/** The three products this customer has bought the most packs of. */
function favourites(orders: Order[]) {
  const bought = new Map<
    string,
    { item: Order["items"][number]; packs: number }
  >();
  for (const order of orders) {
    // Unpaid and cancelled orders were never bought.
    if (order.status === "CANCELLED" || order.status === "PENDING") continue;
    for (const item of order.items) {
      const packs = bought.get(item.productId)?.packs ?? 0;
      bought.set(item.productId, { item, packs: packs + item.quantity });
    }
  }
  return [...bought.values()].sort((a, b) => b.packs - a.packs).slice(0, 3);
}

function Favourites({ orders }: { orders: Order[] }) {
  const top = favourites(orders);
  const most = top[0]?.packs ?? 1;
  return (
    <section className={`${card} flex flex-col gap-2`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={cardTitle}>
          <Heart className="size-5 text-marigold" aria-hidden />
          Your favourites
        </h2>
        <Link href="/products" className={textLink}>
          Shop <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {top.length ? (
        <ol className="flex flex-col gap-3">
          {top.map(({ item, packs }, index) => (
            <li key={item.productId} className="flex items-center gap-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-bold">
                {index + 1}
              </span>
              <ProductImage
                src={item.product.imageUrl}
                alt=""
                className="h-10 w-15 shrink-0 rounded-lg"
              />
              <p className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="block truncate text-sm font-bold hover:underline"
                >
                  {item.name}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {item.packSize}
                </span>
              </p>
              <div className="w-24 text-right text-xs font-semibold">
                {packs} {packs === 1 ? "pack" : "packs"}
                <div className="mt-1 h-1.5 rounded bg-muted">
                  <div
                    className="h-full rounded bg-primary"
                    style={{ width: `${(packs / most) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-4 text-muted-foreground">
          Nothing yet. What you buy most will appear here.
        </p>
      )}
      <p className="mt-auto rounded-lg bg-mint px-3.5 py-2.5 text-xs">
        One order can hold products from one farmer.
      </p>
    </section>
  );
}

function QuickActions() {
  const actions = [
    {
      label: "View orders",
      icon: ShoppingBag,
      href: "/dashboard/customer/orders",
    },
    { label: "My cart", icon: ShoppingCart, href: "/dashboard/customer/cart" },
    { label: "Find farmers", icon: Users, href: "/farmers" },
    {
      label: "Update profile",
      icon: User,
      href: "/dashboard/customer/profile",
    },
  ];
  return (
    <section className={`${card} flex flex-col gap-3 p-5`}>
      <h2 className={cardTitle}>
        <Zap className="size-5 text-primary" aria-hidden />
        Quick actions
      </h2>
      <Link href="/products" className={look.primary}>
        <Store className="size-4" aria-hidden /> Browse products
      </Link>
      {actions.map(({ label, icon: Icon, href }) => (
        <Link key={label} href={href} className={look.outline}>
          <Icon className="size-4.5" aria-hidden />
          {label}
        </Link>
      ))}
    </section>
  );
}

function RecentOrders({ orders }: { orders: Order[] }) {
  const { pay } = useOrderActions();
  return (
    <section className={`${card}`}>
      <div className="flex items-center justify-between gap-2 pb-2">
        <h2 className={cardTitle}>
          <ShoppingBag className="size-5 text-primary" aria-hidden />
          Recent orders
        </h2>
        <Link href="/dashboard/customer/orders" className={textLink}>
          See all orders <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {orders.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          You have no orders yet.
        </p>
      ) : (
        <Table
          heads={["Date", "Farmer and items", "Total", "Status", "Action"]}
          className="min-w-140"
        >
          {orders.slice(0, 4).map((order) => (
            <tr key={order.id}>
              <td className={`${cell} whitespace-nowrap`}>
                {date(order.createdAt)}
              </td>
              <td className={cell}>
                <strong className="block">{order.farmer.name}</strong>
                <span className="text-xs text-muted-foreground">
                  {itemSummary(order)}
                </span>
              </td>
              <td className={`${cell} font-semibold`}>
                {taka(order.totalAmount)}
              </td>
              <td className={cell}>
                <StatusBadge status={order.status} />
              </td>
              <td className={`${cell} text-right`}>
                {order.status === "PENDING" ? (
                  <button
                    type="button"
                    className={look.rowPrimary}
                    disabled={pay.isPending}
                    onClick={() => pay.mutate(order.id)}
                  >
                    Pay now
                  </button>
                ) : (
                  <Link
                    href={`/dashboard/customer/orders/${order.id}`}
                    className={`${textLink} justify-end`}
                  >
                    View <ArrowRight className="size-4" aria-hidden />
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </section>
  );
}

function Alerts({ orders }: { orders: Order[] }) {
  const { pay } = useOrderActions();
  const items = useCart((cart) => cart.items);
  const unpaid = orders.filter((order) => order.status === "PENDING");
  const next = unpaid[0];
  const packs = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-wrap items-center gap-5 rounded-2xl border bg-sand p-5">
        <Wallet className="size-7 text-warn" aria-hidden />
        <div className="min-w-48 flex-1">
          <h2 className={cardTitle}>Payments</h2>
          <p className="text-xs text-muted-foreground">
            {next
              ? `${unpaid.length === 1 ? "1 order is" : `${unpaid.length} orders are`} waiting. The farmer sees an order only after you pay.`
              : "Nothing is waiting for payment."}
          </p>
        </div>
        {next && (
          <button
            type="button"
            className={look.primary}
            disabled={pay.isPending}
            onClick={() => pay.mutate(next.id)}
          >
            Pay {taka(next.totalAmount)}
          </button>
        )}
      </section>
      <section className="flex grow flex-wrap items-center gap-5 rounded-2xl border bg-mint p-5">
        <ShoppingCart className="size-7 text-primary" aria-hidden />
        <div className="min-w-48 flex-1">
          <h2 className={cardTitle}>Your cart</h2>
          <p className="text-xs text-muted-foreground">
            {packs
              ? `${packs} ${packs === 1 ? "pack" : "packs"}, ${taka(cartTotal)}`
              : "Your cart is empty."}
          </p>
        </div>
        <Link
          href={packs ? "/dashboard/customer/cart" : "/products"}
          className={look.outline}
        >
          {packs ? "View cart" : "Start shopping"}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    </div>
  );
}

function Content({ name }: { name: string }) {
  const stats = useOrderStats();
  const orders = useQuery({
    queryKey: ["orders", "all"],
    queryFn: getAllMyOrders,
  });
  const error = stats.error ?? orders.error;

  const count = stats.data?.ordersByStatus ?? {};
  const cards = [
    {
      icon: Wallet,
      title: "Total spent",
      value: taka(stats.data?.totalSpent ?? 0),
      note: "Verified payments",
    },
    {
      icon: Package,
      title: "Orders",
      value: Object.values(count).reduce((sum, value) => sum + value, 0),
      note: "All time",
    },
    {
      icon: Truck,
      title: "In progress",
      value: (count.PAID ?? 0) + (count.APPROVED ?? 0),
      note: "Paid or approved",
    },
    {
      icon: CircleCheck,
      title: "Completed",
      value: count.COMPLETED ?? 0,
      note: "Delivered orders",
    },
  ];

  return (
    <>
      <PageHero
        title={`Hello, ${name}`}
        text="Here is what is happening with your orders."
      >
        <Link href="/products" className={look.primary}>
          <Store className="size-5" aria-hidden /> Browse products
        </Link>
      </PageHero>
      {error ? (
        <LoadError error={error} />
      ) : !stats.data || !orders.data ? (
        <Loading />
      ) : (
        <>
          <Stats cards={cards} />
          <div className="grid grid-cols-1 gap-4 min-[80rem]:grid-cols-2 min-[90rem]:grid-cols-[1.3fr_1fr_0.55fr]">
            <MoneyChart
              orders={orders.data}
              title="Spending overview"
              totalLabel="Total spent"
            />
            <Favourites orders={orders.data} />
            <QuickActions />
          </div>
          <div className="grid grid-cols-1 gap-4 items-start min-[80rem]:grid-cols-[1.5fr_1fr]">
            <RecentOrders orders={orders.data} />
            <Alerts orders={orders.data} />
          </div>
        </>
      )}
    </>
  );
}

export function Overview() {
  return (
    <RoleOnly account="CUSTOMER">
      {(user) => <Content name={user.name} />}
    </RoleOnly>
  );
}
