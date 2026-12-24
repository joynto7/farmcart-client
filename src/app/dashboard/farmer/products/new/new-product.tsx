"use client";

import { RoleOnly } from "@/components/dashboard/ui";
import { ProductForm } from "@/components/farmer/product-form";

export function NewProduct() {
  return (
    <RoleOnly account="FARMER">
      {(user) => <ProductForm farmerName={user.name} />}
    </RoleOnly>
  );
}
