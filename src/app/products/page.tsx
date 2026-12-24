import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AskBox } from "@/components/ai/ask-box";
import { PageHero } from "@/components/shop/page-hero";
import { ShopShell } from "@/components/shop/shell";
import { look } from "@/lib/look";
import { getFarmers, getProducts } from "@/lib/server-api";
import { categories } from "@/lib/types";
import { FilterPanel, type Filters, SortSelect } from "./filters";
import { ShopCard } from "./shop-card";

export const metadata: Metadata = { title: "Products" };

const PER_PAGE = 9;
const sorts = ["newest", "price_asc", "price_desc", "name"];
const uuid =
  /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

// Keep only values the API accepts, so a hand-edited URL never breaks the page.
function readFilters(params: Record<string, string | string[] | undefined>) {
  // A ticked checkbox list arrives as ?category=A&category=B.
  const list = (key: string) => [params[key] ?? []].flat();
  const text = (key: string) => list(key)[0]?.trim() ?? "";
  const whole = (key: string) => (/^\d{1,7}$/.test(text(key)) ? text(key) : "");
  const filters: Filters = {
    search: text("search").slice(0, 80),
    category: list("category").filter((value) =>
      categories.some((category) => category.value === value),
    ),
    farmerId: list("farmerId")
      .filter((value) => uuid.test(value))
      .slice(0, 50),
    stock: text("stock") === "out" ? "out" : "in",
    minPrice: whole("minPrice"),
    maxPrice: whole("maxPrice"),
    sort: sorts.includes(text("sort")) ? text("sort") : "newest",
  };
  const page = Math.min(Math.max(Number(whole("page")) || 1, 1), 10_000);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    // Lists are sent as "A,B".
    if (value.length) query.set(key, [value].flat().join(","));
  }
  return { filters, page, query };
}

async function Results({
  searchParams,
}: Pick<PageProps<"/products">, "searchParams">) {
  const { filters, page, query } = readFilters(await searchParams);
  const [list, farmers] = await Promise.all([
    getProducts(
      new URLSearchParams([
        ...query,
        ["page", String(page)],
        ["limit", String(PER_PAGE)],
      ]),
    ),
    getFarmers(),
  ]);

  // Links keep the repeated form, which readFilters understands.
  const href = (target: number) => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      for (const each of [value].flat()) {
        if (each) next.append(key, each);
      }
    }
    next.set("page", String(target));
    return `/products?${next}`;
  };

  return (
    // The key resets the form's fields when the URL changes.
    <div
      key={query.toString()}
      className="flex flex-col gap-5 md:flex-row md:items-start"
    >
      <div className="shrink-0 md:w-60">
        <FilterPanel values={filters} farmers={farmers} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <SortSelect value={filters.sort} />
        {!list ? (
          <p role="alert">
            Products can't be loaded right now. Please try again shortly.
          </p>
        ) : list.products.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
            No products found. Try another search or clear the filters.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 min-[74rem]:grid-cols-3">
            {list.products.map((product) => (
              <ShopCard key={product.id} product={product} />
            ))}
          </div>
        )}
        {list && list.totalPages > 1 && (
          <nav aria-label="Pages" className="flex justify-center gap-2.5">
            {page > 1 && (
              <Link
                href={href(page - 1)}
                className={look.outline}
                aria-label="Previous page"
              >
                <ChevronLeft className="size-4" />
              </Link>
            )}
            {Array.from(
              { length: Math.min(list.totalPages, 5) },
              (_, index) => {
                const first = Math.max(
                  1,
                  Math.min(page - 2, list.totalPages - 4),
                );
                const number = first + index;
                return (
                  <Link
                    key={number}
                    href={href(number)}
                    aria-current={number === page ? "page" : undefined}
                    className={`${number === page ? look.primary : look.outline} min-w-11`}
                  >
                    {number}
                  </Link>
                );
              },
            )}
            {page < list.totalPages && (
              <Link
                href={href(page + 1)}
                className={look.outline}
                aria-label="Next page"
              >
                <ChevronRight className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}

// The counts come from the farmer list, so filters do not change them.
async function Counts() {
  const farmers = await getFarmers();
  const products = farmers.reduce((sum, farm) => sum + farm.productCount, 0);
  return `${products} fresh products from ${farmers.length} local farmers.`;
}

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <ShopShell>
      <PageHero
        title="All products"
        text={
          <Suspense fallback="Fresh products from local farmers.">
            <Counts />
          </Suspense>
        }
      />
      <AskBox />
      <Suspense
        fallback={
          <output className="block text-muted-foreground">
            Loading products…
          </output>
        }
      >
        <Results searchParams={searchParams} />
      </Suspense>
    </ShopShell>
  );
}
