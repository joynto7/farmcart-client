"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { LoadError, Loading, RoleOnly } from "@/components/dashboard/ui";
import { ProductForm } from "@/components/farmer/product-form";
import { api } from "@/lib/api";
import type { Product, User } from "@/lib/types";

function Content({ id, user }: { id: string; user: User }) {
  const { data: product, error } = useQuery({
    queryKey: ["product", id],
    queryFn: () =>
      api<{ product: Product }>(`/products/${encodeURIComponent(id)}`).then(
        (data) => data.product,
      ),
    retry: false,
  });

  if (error) return <LoadError error={error} />;
  if (!product) return <Loading />;
  if (product.farmerId !== user.id)
    return <LoadError error={new Error("This is not your product")} />;
  return <ProductForm product={product} farmerName={user.name} />;
}

export function EditProduct() {
  const { id } = useParams<{ id: string }>();
  return (
    <RoleOnly account="FARMER">
      {(user) => <Content id={id} user={user} />}
    </RoleOnly>
  );
}
