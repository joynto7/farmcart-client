"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Box,
  Package,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingUp,
  TriangleAlert,
  Trophy,
  User,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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
import { api } from "@/lib/api";
import { getAllMyOrders, getAllMyProducts } from "@/lib/farmer-data";
import { card, cardTitle, cell, look, textLink } from "@/lib/look";
import { farmSales, type Order } from "@/lib/orders";
import { categoryLabel, type Product, taka } from "@/lib/types";

type FarmerStats = {
  lowStock: { id: string; name: string; stock: number }[];
};

function Totals({
  products,
  packsSold,
}: {
  products: Product[];
  packsSold: number;
}) {
  const stock = products.reduce((sum, product) => sum + product.stock, 0);
  const value = products.reduce(
    (sum, product) => sum + product.price * product.stock,
    0,
  );
  const cards = [
    {
      icon: Package,
      title: "Total products",
      value: products.length,
      note: "Active listings",
    },
    {
      icon: Tag,
      title: "Total stock",
      value: `${stock.toLocaleString("en-IN")} packs`,
      note: "Across all products",
    },
    {
      icon: ShoppingCart,
      title: "Total value",
      value: taka(value),
      note: "Price of all your stock",
    },
    {
      icon: ShoppingBag,
      title: "Packs sold",
      value: packsSold.toLocaleString("en-IN"),
      note: "In paid orders",
    },
  ];
  return <Stats cards={cards} />;
}

/** The three products with the most packs in paid orders. */
function bestSellers(orders: Order[], products: Product[]) {
  const sold = new Map<string, number>();
  for (const order of orders) {
    if (order.status === "CANCELLED") continue;
    for (const item of order.items) {
      sold.set(item.name, (sold.get(item.name) ?? 0) + item.quantity);
    }
  }
  return products
    .flatMap((product) => {
      const packs = sold.get(product.name);
      return packs ? [{ product, packs }] : [];
    })
    .sort((a, b) => b.packs - a.packs)
    .slice(0, 3);
}

function TopProducts({
  orders,
  products,
}: {
  orders: Order[];
  products: Product[];
}) {
  const top = bestSellers(orders, products);
  const best = top[0];
  return (
    <section className={`${card} flex flex-col gap-2`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={cardTitle}>
          <Trophy className="size-5 text-marigold" aria-hidden />
          Top products
        </h2>
        <Link href="/dashboard/farmer/products" className={textLink}>
          See all <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {best ? (
        <ol className="flex flex-col gap-3">
          {top.map(({ product, packs }, index) => (
            <li key={product.id} className="flex items-center gap-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-bold">
                {index + 1}
              </span>
              <ProductImage
                src={product.imageUrl}
                alt=""
                className="h-10 w-15 shrink-0 rounded-lg"
              />
              <p className="min-w-0 flex-1">
                <strong className="block truncate text-sm">
                  {product.name}
                </strong>
                <span className="text-xs text-muted-foreground">
                  {categoryLabel(product.category)}
                </span>
              </p>
              <div className="w-30 text-right text-xs font-semibold">
                {packs} {packs === 1 ? "pack" : "packs"}
                <div className="mt-1 h-1.5 rounded bg-muted">
                  <div
                    className="h-full rounded bg-primary"
                    style={{ width: `${(packs / best.packs) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-4 text-muted-foreground">
          No sales yet. Your best sellers will appear here after the first paid
          order.
        </p>
      )}
      <p className="mt-auto flex items-center gap-2.5 rounded-lg bg-mint px-3.5 py-2.5 text-xs">
        <TrendingUp className="size-5 shrink-0 text-primary" aria-hidden />
        {best
          ? `Your ${categoryLabel(best.product.category)} products are selling the most!`
          : "Keep your stock up to date to get your first sale."}
      </p>
    </section>
  );
}

function QuickActions() {
  const actions = [
    { label: "View orders", icon: ShoppingBag, href: "orders" },
    { label: "Manage stock", icon: Box, href: "products" },
    { label: "Update profile", icon: User, href: "profile" },
  ];
  return (
    <section className={`${card} flex flex-col gap-3 p-5`}>
      <h2 className={cardTitle}>
        <Zap className="size-5 text-primary" aria-hidden />
        Quick actions
      </h2>
      <Link href="/dashboard/farmer/products/new" className={look.primary}>
        <Plus className="size-4" aria-hidden /> Add product
      </Link>
      {actions.map(({ label, icon: Icon, href }) => (
        <Link
          key={label}
          href={`/dashboard/farmer/${href}`}
          className={look.outline}
        >
          <Icon className="size-4.5" aria-hidden />
          {label}
        </Link>
      ))}
    </section>
  );
}

function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <section className={`${card}`}>
      <div className="flex items-center justify-between gap-2 pb-2">
        <h2 className={cardTitle}>
          <ShoppingBag className="size-5 text-primary" aria-hidden />
          Recent orders
        </h2>
        <Link href="/dashboard/farmer/orders" className={textLink}>
          See all orders <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {orders.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No paid orders yet.
        </p>
      ) : (
        <Table
          heads={["Product", "Customer", "Quantity", "Status", "Action"]}
          className="min-w-140"
        >
          {orders.slice(0, 3).map((order) => {
            const [first] = order.items;
            const packs = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0,
            );
            return (
              <tr key={order.id}>
                <td className={`${cell} whitespace-nowrap`}>
                  {first?.name}
                  {order.items.length > 1 && ` +${order.items.length - 1} more`}
                </td>
                <td className={cell}>{order.customer.name}</td>
                <td className={cell}>
                  {packs} {packs === 1 ? "pack" : "packs"}
                </td>
                <td className={cell}>
                  <StatusBadge status={order.status} />
                </td>
                <td className={`${cell} text-right`}>
                  <Link
                    href="/dashboard/farmer/orders"
                    className={`${textLink} justify-end`}
                  >
                    View <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </section>
  );
}

function Alerts({ lowStock, completed }: FarmerStats & { completed: number }) {
  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-wrap items-center gap-5 rounded-2xl border bg-sand p-5">
        <TriangleAlert
          className="size-7 fill-[#e8741a] text-sand"
          aria-hidden
        />
        <div className="min-w-48 flex-1">
          <h2 className={cardTitle}>Low stock alert</h2>
          <p className="text-xs text-muted-foreground">
            {lowStock.length
              ? lowStock
                  .map(
                    ({ name, stock }) =>
                      `${name}: ${stock ? `${stock} left` : "sold out"}`,
                  )
                  .join(", ")
              : "Every product has more than 5 packs."}
          </p>
        </div>
        <Image
          src="/shop/crate.jpg"
          alt=""
          width={112}
          height={66}
          className="h-16 w-auto rounded-lg max-sm:hidden"
        />
        <Link href="/dashboard/farmer/products" className={look.outline}>
          View details <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
      <section className="flex grow flex-wrap items-end justify-between gap-4 rounded-2xl border bg-mint p-5">
        <div>
          <h2 className={cardTitle}>
            <TrendingUp className="size-5 text-primary" aria-hidden />
            Farm performance
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            <strong className="mr-2 text-2xl text-foreground">
              {completed}
            </strong>
            {completed === 1 ? "order" : "orders"} completed
          </p>
        </div>
      </section>
    </div>
  );
}

function Content({ name }: { name: string }) {
  const stats = useQuery({
    queryKey: ["stats"],
    queryFn: () => api<FarmerStats>("/stats/farmer"),
  });
  const products = useQuery({
    queryKey: ["my-products", "all"],
    queryFn: getAllMyProducts,
  });
  const orders = useQuery({
    queryKey: ["orders", "all"],
    queryFn: getAllMyOrders,
  });

  const error = stats.error ?? products.error ?? orders.error;
  const sales = farmSales(orders.data ?? []);

  return (
    <>
      <PageHero
        title={`Hello, ${name}`}
        text="Here's what's happening with your farm today."
      >
        <Link href="/dashboard/farmer/products/new" className={look.primary}>
          <Plus className="size-5" aria-hidden /> Add product
        </Link>
      </PageHero>
      {error ? (
        <LoadError error={error} />
      ) : !stats.data || !products.data || !orders.data ? (
        <Loading />
      ) : (
        <>
          <Totals products={products.data} packsSold={sales.packs} />
          <div className="grid grid-cols-1 gap-4 min-[80rem]:grid-cols-2 min-[90rem]:grid-cols-[1.3fr_1fr_0.55fr]">
            <MoneyChart
              orders={orders.data}
              title="Sales overview"
              totalLabel="Total earnings"
            />
            <TopProducts orders={orders.data} products={products.data} />
            <QuickActions />
          </div>
          <div className="grid grid-cols-1 gap-4 items-start min-[80rem]:grid-cols-[1.5fr_1fr]">
            <RecentOrders orders={orders.data} />
            <Alerts
              lowStock={stats.data.lowStock}
              completed={sales.completed}
            />
          </div>
        </>
      )}
    </>
  );
}

export function Overview() {
  return (
    <RoleOnly account="FARMER">
      {(user) => <Content name={user.name} />}
    </RoleOnly>
  );
}
