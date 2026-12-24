import Link from "next/link";
import { ProductImage } from "@/components/site/product-image";
import { type Product, taka } from "@/lib/types";
import { panel } from "../look";

export function ProductRows({ products }: { products: Product[] }) {
  return (
    <ul className={panel}>
      {products.map((product) => (
        <li
          key={product.id}
          className="flex items-center gap-2.5 border-b px-3 py-1.5 last:border-0"
        >
          <ProductImage
            src={product.imageUrl}
            alt=""
            className="size-11 shrink-0 rounded-lg"
          />
          <p className="min-w-0 flex-1 leading-snug">
            <strong className="block truncate text-sm">{product.name}</strong>
            <span className="text-xs text-muted-foreground">
              {product.packSize}, {taka(product.price)},{" "}
              {product.stock ? `${product.stock} packs` : "sold out"}
            </span>
          </p>
          <Link
            href={`/dashboard/farmer/products/${product.id}/edit`}
            aria-label={`Edit ${product.name}`}
            className="inline-flex min-h-11 shrink-0 items-center px-2 text-sm font-semibold text-primary underline"
          >
            Edit
          </Link>
        </li>
      ))}
    </ul>
  );
}
