import Link from "next/link";
import { categoryLabel, type Product, taka } from "@/lib/types";
import { AddToCartButton } from "./add-to-cart";
import { ProductImage } from "./product-image";

export function ProductCard({
  product,
  simple,
  noButton,
}: {
  product: Product;
  /** The landing page design leaves out the category and stock lines. */
  simple?: boolean;
  noButton?: boolean;
}) {
  const href = `/products/${product.id}`;
  const note =
    product.stock === 0
      ? "Out of stock"
      : product.stock <= 5
        ? `Only ${product.stock} left`
        : "In stock";
  const noteColor =
    product.stock === 0
      ? "text-danger"
      : product.stock <= 5
        ? "text-warn"
        : "text-muted-foreground";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-card">
      <Link href={href} tabIndex={-1} aria-hidden="true">
        <ProductImage
          src={product.imageUrl}
          alt=""
          className="aspect-4/3 w-full"
        />
      </Link>
      <div className={`flex grow flex-col p-4 ${simple ? "gap-2" : "gap-1.5"}`}>
        {!simple && (
          <span className="text-xs text-muted-foreground">
            {categoryLabel(product.category)}
          </span>
        )}
        <h3 className="font-bold">
          <Link href={href} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">
          {product.packSize} · by {product.farmer.name}
        </p>
        {!simple && (
          <p className={`text-xs font-semibold ${noteColor}`}>{note}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <strong className="text-lg">{taka(product.price)}</strong>
          {!noButton && <AddToCartButton product={product} />}
        </div>
      </div>
    </article>
  );
}

export const productGrid =
  "grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5";

export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <output className={productGrid} aria-label="Loading products">
      {Array.from({ length: count }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <div key={index} className="h-80 animate-pulse rounded-2xl bg-muted" />
      ))}
    </output>
  );
}
