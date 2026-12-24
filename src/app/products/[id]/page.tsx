import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopShell } from "@/components/shop/shell";
import { BuyBox } from "@/components/site/add-to-cart";
import { ProductCard } from "@/components/site/product-card";
import { ProductImage } from "@/components/site/product-image";
import { card, textLink } from "@/lib/look";
import { getProduct, getProducts } from "@/lib/server-api";
import { categories, categoryLabel, taka } from "@/lib/types";

async function Details({
  params,
}: Pick<PageProps<"/products/[id]">, "params">) {
  const { id } = await params;
  const product = await getProduct(id);
  if (product === "missing") notFound();
  if (!product)
    return (
      <p role="alert" className="py-16 text-center">
        This product can't be loaded right now. Please try again shortly.
      </p>
    );

  const list = await getProducts(
    new URLSearchParams({ category: product.category, limit: "5" }),
  );
  const related =
    list?.products.filter((other) => other.id !== product.id).slice(0, 4) ?? [];
  const tint = categories.find(
    (category) => category.value === product.category,
  )?.tint;
  const label = categoryLabel(product.category);

  return (
    <div className="flex flex-col gap-10">
      <title>{`${product.name} · FarmCart`}</title>
      <div className="flex flex-col gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2.5 text-sm text-muted-foreground"
        >
          <Link href="/products" className={textLink}>
            Products
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/products?category=${product.category}`}
            className={textLink}
          >
            {label}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
        <div className="flex flex-wrap items-start gap-8">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className="aspect-4/3 min-w-0 flex-[1_1_440px] rounded-2xl"
          />
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
            <div className="flex flex-col gap-2.5">
              <span
                className={`self-start rounded-full px-3 py-1 text-xs font-semibold ${tint}`}
              >
                {label}
              </span>
              <h1 className="text-3xl font-bold">{product.name}</h1>
              <p className="text-muted-foreground">
                Grown and sold by{" "}
                <Link
                  href={`/farmers/${product.farmer.id}`}
                  className="font-bold text-foreground underline"
                >
                  {product.farmer.name}
                </Link>
              </p>
            </div>
            <p className="flex flex-wrap items-baseline gap-2.5">
              <strong className="text-2xl">{taka(product.price)}</strong>
              <span className="text-muted-foreground">
                per {product.packSize} pack
              </span>
            </p>
            <p
              className={`font-semibold ${product.stock ? "text-primary" : "text-danger"}`}
            >
              {product.stock
                ? `In stock: ${product.stock} packs`
                : "Out of stock"}
            </p>
            <p className="whitespace-pre-line text-muted-foreground">
              {product.description}
            </p>
            <BuyBox product={product} />
            <div className={`${card} flex flex-col gap-1.5 bg-surface`}>
              <strong>Good to know</strong>
              <span>One order holds products from one farmer.</span>
              <span>Pay online through SSLCommerz.</span>
              <span>
                The farmer approves your paid order before completing it.
              </span>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="flex flex-col gap-5">
          <h2 className="text-2xl font-bold">More in {label}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
            {related.map((other) => (
              <ProductCard key={other.id} product={other} simple noButton />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <ShopShell>
      <Suspense
        fallback={
          <output
            aria-label="Loading product"
            className="block h-130 animate-pulse rounded-2xl bg-muted"
          />
        }
      >
        <Details params={params} />
      </Suspense>
    </ShopShell>
  );
}
