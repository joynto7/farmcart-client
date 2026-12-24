"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Ellipsis,
  LayoutGrid,
  List,
  Package,
  Plus,
  ShoppingCart,
  Tag,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  Badge,
  ConfirmButton,
  Empty,
  LoadError,
  Loading,
  Pager,
  RoleOnly,
  Stats,
  Table,
} from "@/components/dashboard/ui";
import { PageHero } from "@/components/shop/page-hero";
import { ProductImage } from "@/components/site/product-image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { getAllMyProducts } from "@/lib/farmer-data";
import { card, cardTitle, cell, field, look } from "@/lib/look";
import { categoryLabel, type Product, taka } from "@/lib/types";

const PER_PAGE = 10;

function status(stock: number) {
  if (stock === 0) return { label: "Sold out", color: "bg-blush text-danger" };
  if (stock <= 5) return { label: "Low stock", color: "bg-sand text-warn" };
  return { label: "Active", color: "bg-mint text-green-ink" };
}

function Totals({ products }: { products: Product[] }) {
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
      note: "Inventory worth",
    },
    {
      icon: TriangleAlert,
      title: "Low stock",
      value: products.filter((product) => product.stock <= 5).length,
      note: "5 packs or fewer",
    },
  ];
  return <Stats cards={cards} />;
}

function Content() {
  // The top bar's search box lands here as ?search=.
  const fromUrl = useSearchParams().get("search") ?? "";
  const [search, setSearch] = useState(fromUrl);
  const [seen, setSeen] = useState(fromUrl);
  const [show, setShow] = useState("all");
  const [view, setView] = useState<"list" | "grid">("list");
  const [page, setPage] = useState(1);
  if (seen !== fromUrl) {
    setSeen(fromUrl);
    setSearch(fromUrl);
    setPage(1);
  }

  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: ["my-products", "all"],
    queryFn: getAllMyProducts,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api(`/products/${id}`, undefined, "DELETE"),
    onSuccess: () => void toast.success("Product deleted"),
    onError: (error) => toast.error(error.message),
    onSettled: () =>
      Promise.all(
        ["my-products", "stats", "farmers"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  });

  const all = list.data ?? [];
  const matches = all.filter(
    (product) =>
      product.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (show === "all" || status(product.stock).label === show),
  );
  const totalPages = Math.max(Math.ceil(matches.length / PER_PAGE), 1);
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PER_PAGE;
  const rows = matches.slice(start, start + PER_PAGE);

  const actions = (product: Product) => (
    <div className="flex items-center justify-end gap-1.5">
      <Link
        href={`/dashboard/farmer/products/${product.id}/edit`}
        aria-label={`Edit ${product.name}`}
        className={look.rowOutline}
      >
        Edit
      </Link>
      <ConfirmButton
        label="Delete"
        ariaLabel={`Delete ${product.name}`}
        title={`Delete ${product.name}?`}
        text="It leaves the shop. Old orders keep their details."
        confirm="Delete"
        onConfirm={() => remove.mutate(product.id)}
        disabled={remove.isPending}
      />
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`More for ${product.name}`}
          className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-muted"
        >
          <Ellipsis className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/products/${product.id}`}>View in shop</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  const badge = (stock: number) => (
    <Badge className={status(stock).color}>{status(stock).label}</Badge>
  );

  const name = (product: Product) => (
    <div>
      <Link
        href={`/products/${product.id}`}
        className="block font-bold hover:underline"
      >
        {product.name}
      </Link>
      <span className="text-xs text-muted-foreground">
        {categoryLabel(product.category)}
      </span>
    </div>
  );

  return (
    <>
      <PageHero
        title="My products"
        text={
          list.data
            ? `${list.data.length} ${list.data.length === 1 ? "product" : "products"} listed in your shop.`
            : "Everything you sell in the shop."
        }
      >
        <Link href="/dashboard/farmer/products/new" className={look.primary}>
          <Plus className="size-5" aria-hidden /> Add product
        </Link>
      </PageHero>
      {list.error ? (
        <LoadError error={list.error} />
      ) : !list.data ? (
        <Loading />
      ) : (
        <>
          <Totals products={all} />
          <section className={`${card} flex flex-col gap-4`}>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className={`${cardTitle} mr-auto`}>
                <Package className="size-5 text-primary" aria-hidden />
                All products
              </h2>
              <input
                type="search"
                aria-label="Search your products"
                placeholder="Search your products..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                className={`${field} w-65 max-w-full`}
              />
              <select
                aria-label="Show"
                value={show}
                onChange={(event) => {
                  setShow(event.target.value);
                  setPage(1);
                }}
                className={field}
              >
                <option value="all">All products</option>
                <option value="Active">Active</option>
                <option value="Low stock">Low stock</option>
                <option value="Sold out">Sold out</option>
              </select>
              <div className="flex rounded-lg border border-line p-0.5">
                {(
                  [
                    ["grid", LayoutGrid],
                    ["list", List],
                  ] as const
                ).map(([value, Icon]) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} view`}
                    aria-pressed={view === value}
                    onClick={() => setView(value)}
                    className={`flex h-9.5 w-10 items-center justify-center rounded-md ${view === value ? "bg-mint text-green-ink" : ""}`}
                  >
                    <Icon className="size-5" />
                  </button>
                ))}
              </div>
            </div>

            {rows.length === 0 ? (
              <Empty>
                {all.length === 0
                  ? "You have not added any products yet."
                  : "No products match."}
              </Empty>
            ) : view === "list" ? (
              <Table
                heads={["Product", "Price", "Stock", "Status", "Actions"]}
                className="min-w-190"
              >
                {rows.map((product) => (
                  <tr key={product.id}>
                    <td className={cell}>
                      <div className="flex items-center gap-4">
                        <ProductImage
                          src={product.imageUrl}
                          alt=""
                          className="h-11 w-16 shrink-0 rounded-lg"
                        />
                        {name(product)}
                      </div>
                    </td>
                    <td className={`${cell} font-bold`}>
                      {taka(product.price)}
                    </td>
                    <td className={`${cell} whitespace-nowrap`}>
                      {product.stock} packs
                    </td>
                    <td className={cell}>{badge(product.stock)}</td>
                    <td className={cell}>{actions(product)}</td>
                  </tr>
                ))}
              </Table>
            ) : (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
                {rows.map((product) => (
                  <li
                    key={product.id}
                    className="flex flex-col gap-3 overflow-hidden rounded-2xl border pb-3"
                  >
                    <ProductImage
                      src={product.imageUrl}
                      alt=""
                      className="aspect-16/9 w-full"
                    />
                    <div className="flex items-start justify-between gap-2 px-3">
                      {name(product)}
                      {badge(product.stock)}
                    </div>
                    <p className="px-3 font-semibold">
                      {taka(product.price)} · {product.stock} packs
                    </p>
                    {actions(product)}
                  </li>
                ))}
              </ul>
            )}

            <p className="text-xs text-muted-foreground">
              Showing {rows.length ? start + 1 : 0}–{start + rows.length} of{" "}
              {matches.length} products
            </p>
            <Pager page={current} totalPages={totalPages} onChange={setPage} />
          </section>
        </>
      )}
    </>
  );
}

export function MyProducts() {
  return <RoleOnly account="FARMER">{() => <Content />}</RoleOnly>;
}
