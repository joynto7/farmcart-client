"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { PhotoDraft } from "@/components/ai/photo-draft";
import { PageTitle } from "@/components/dashboard/ui";
import { Field } from "@/components/site/field";
import { ProductImage } from "@/components/site/product-image";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { field, look } from "@/lib/look";
import { productSchema } from "@/lib/product";
import { categories, categoryLabel, type Product, taka } from "@/lib/types";

const row = "grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4";

function Problem({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p id={id} className="text-xs text-destructive">
      {text}
    </p>
  ) : null;
}

/** Adds a product, or edits one when it is given. */
export function ProductForm({
  product,
  farmerName,
}: {
  product?: Product;
  farmerName: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const categoryId = useId();
  const descriptionId = useId();
  const { register, handleSubmit, formState, control, setValue } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      category: product?.category,
      packSize: product?.packSize ?? "",
      price: product?.price ?? "",
      stock: product ? String(product.stock) : "",
      description: product?.description ?? "",
      imageUrl: product?.imageUrl ?? "",
    },
  });
  const values = useWatch({ control });
  const errors = formState.errors;

  const save = useMutation({
    mutationFn: (body: object) =>
      product
        ? api(`/products/${product.id}`, body, "PATCH")
        : api("/products", body),
    onSuccess: () => {
      for (const key of ["my-products", "stats", "product"])
        queryClient.removeQueries({ queryKey: [key] });
      toast.success(product ? "Product updated" : "Product added");
      router.push("/dashboard/farmer/products");
    },
    onError: (error) => toast.error(error.message),
  });

  const preview = /^(https:\/\/|\/api\/uploads\/)/.test(values.imageUrl ?? "")
    ? (values.imageUrl as string)
    : "";

  // What similar products cost. Plain arithmetic in our backend, not AI.
  const similar = new URLSearchParams({
    name: values.name?.trim() ?? "",
    category: values.category ?? "",
    packSize: values.packSize?.trim() ?? "",
  });
  const hint = useQuery({
    queryKey: ["price-hint", similar.toString()],
    queryFn: () =>
      api<{ hint: { price: number; count: number } | null }>(
        `/ai/price-hint?${similar}`,
      ),
    enabled: Boolean(
      (values.name?.trim().length ?? 0) >= 2 &&
        values.category &&
        values.packSize?.trim(),
    ),
  }).data?.hint;

  return (
    <>
      <PageTitle title={product ? "Edit product" : "Add product"}>
        Customers see it in the shop as soon as you save.
      </PageTitle>
      <div className="flex flex-wrap items-start gap-6">
        <form
          noValidate
          onSubmit={handleSubmit((data) => save.mutate(data))}
          className="flex min-w-0 flex-[999_1_420px] flex-col gap-4 rounded-2xl border p-5"
        >
          <PhotoDraft
            imageUrl={values.imageUrl ?? ""}
            hasText={Boolean(values.name || values.description)}
            onPhoto={(url) =>
              setValue("imageUrl", url, { shouldValidate: true })
            }
            onDraft={(draft) => {
              for (const key of ["name", "category", "description"] as const)
                setValue(key, draft[key], { shouldValidate: true });
            }}
          />
          <Field
            label="Product name"
            placeholder="Ripe Bananas"
            error={errors.name?.message}
            {...register("name")}
          />
          <div className={row}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={categoryId} className="text-sm font-semibold">
                Category
              </label>
              <select
                id={categoryId}
                className={field}
                aria-invalid={Boolean(errors.category)}
                {...register("category")}
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              <Problem
                id={`${categoryId}-error`}
                text={errors.category?.message}
              />
            </div>
            <Field
              label="Pack size"
              placeholder="1 kg or 12 pcs"
              error={errors.packSize?.message}
              {...register("packSize")}
            />
          </div>
          <div className={row}>
            <Field
              label="Price per pack (৳)"
              type="number"
              min={10}
              placeholder="110"
              hint="Whole taka, at least 10"
              error={errors.price?.message}
              {...register("price")}
            />
            <Field
              label="Packs in stock"
              type="number"
              min={0}
              placeholder="60"
              hint="Enter 0 if sold out"
              error={errors.stock?.message}
              {...register("stock")}
            />
          </div>
          {hint && (
            <p className="-mt-2 flex flex-wrap items-center gap-x-2 text-sm">
              Suggested: {taka(hint.price)} (from {hint.count} similar products)
              <button
                type="button"
                className="min-h-11 px-2 font-semibold text-primary underline"
                onClick={() =>
                  setValue("price", hint.price, { shouldValidate: true })
                }
              >
                Use
              </button>
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor={descriptionId} className="text-sm font-semibold">
              Description
            </label>
            <textarea
              id={descriptionId}
              rows={4}
              placeholder="How it is grown, how fresh it is, how to keep it"
              className="resize-y rounded-lg border-[1.5px] border-input bg-background px-3 py-2.5 text-sm"
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description ? (
              <Problem
                id={`${descriptionId}-error`}
                text={errors.description.message}
              />
            ) : (
              <p className="text-xs text-muted-foreground">
                At least 10 characters
              </p>
            )}
          </div>
          <Field
            label="Photo link"
            type="url"
            placeholder="https://"
            hint="Upload above, or paste an address that starts with https://"
            error={errors.imageUrl?.message}
            {...register("imageUrl")}
          />
          <div className="flex flex-wrap justify-end gap-2.5 border-t pt-4.5">
            <Link href="/dashboard/farmer/products" className={look.outline}>
              Cancel
            </Link>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save product"}
            </Button>
          </div>
        </form>
        <aside
          aria-label="Preview"
          className="flex flex-[1_1_240px] flex-col gap-2.5"
        >
          <span className="text-sm font-semibold">
            How customers will see it
          </span>
          <div className="overflow-hidden rounded-2xl border">
            {preview ? (
              <ProductImage
                src={preview}
                alt=""
                className="aspect-4/3 w-full"
              />
            ) : (
              <div className="flex aspect-4/3 w-full items-center justify-center bg-sage text-sm text-muted-foreground">
                Photo preview
              </div>
            )}
            <div className="flex flex-col gap-1.5 p-4">
              <span className="text-xs text-muted-foreground">
                {values.category ? categoryLabel(values.category) : "Category"}
              </span>
              <strong className="text-lg">
                {values.name || "Product name"}
              </strong>
              <span className="text-sm text-muted-foreground">
                {values.packSize || "Pack size"} · by {farmerName}
              </span>
              <strong className="text-lg">
                {taka(Number(values.price) || 0)}
              </strong>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
