"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/site/field";
import { ProductImage } from "@/components/site/product-image";
import { api } from "@/lib/api";
import type { DraftEntry } from "@/lib/farmer-chat";
import { useFarmerChat } from "@/lib/farmer-chat-store";
import { productSchema } from "@/lib/product";
import { categories, type Product } from "@/lib/types";
import { gold, panel } from "../look";

const box =
  "rounded-lg border-[1.5px] border-input bg-background px-3.5 text-sm";

function Problem({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="text-xs text-destructive">
      {text}
    </p>
  ) : null;
}

/** A new product drafted from a photo. Nothing is published until Save. */
export function DraftCard({ entry }: { entry: DraftEntry }) {
  const queryClient = useQueryClient();
  const categoryId = useId();
  const aboutId = useId();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      ...entry.draft,
      packSize: "",
      price: "",
      stock: "",
      imageUrl: entry.imageUrl,
    },
  });
  const errors = formState.errors;
  const card = useRef<HTMLElement>(null);
  const seen = useRef(false);

  // The thread stays at its end, which would hide the photo and name the AI
  // wrote. A new card is shown from its top, once.
  useEffect(() => {
    if (!seen.current && !entry.saved)
      card.current?.scrollIntoView({ block: "start" });
    seen.current = true;
  }, [entry.saved]);

  const save = useMutation({
    mutationFn: (body: object) => api<{ product: Product }>("/products", body),
    onSuccess: ({ product }) => {
      useFarmerChat
        .getState()
        .updateEntry(entry.id, (old) =>
          old.role === "draft" ? { ...old, saved: product.id } : old,
        );
      for (const key of ["my-products", "product"])
        queryClient.removeQueries({ queryKey: [key] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <section ref={card} aria-label="New product" className={panel}>
      <ProductImage
        src={entry.imageUrl}
        alt="The photo you added"
        className="h-40 w-full"
      />
      {entry.saved ? (
        <p className="flex items-center justify-between gap-2 px-3 py-1 text-sm font-semibold">
          Saved. Customers can see it now.
          <Link
            href={`/dashboard/farmer/products/${entry.saved}/edit`}
            className="inline-flex min-h-11 items-center px-2 text-primary underline"
          >
            Edit
          </Link>
        </p>
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit((data) => save.mutate(data))}
          className="flex flex-col gap-3 p-3"
        >
          <p className="text-xs text-muted-foreground">
            The AI wrote this from your photo. Check it before you save.
          </p>
          <Field
            label="Name"
            error={errors.name?.message}
            {...register("name")}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor={categoryId} className="text-sm font-semibold">
              Type
            </label>
            <select
              id={categoryId}
              className={`${box} h-12`}
              {...register("category")}
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            <Problem text={errors.category?.message} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={aboutId} className="text-sm font-semibold">
              About
            </label>
            <textarea
              id={aboutId}
              rows={3}
              className={`${box} resize-y py-3`}
              {...register("description")}
            />
            <Problem text={errors.description?.message} />
          </div>
          <Field
            label="Pack size"
            placeholder="1 kg or 12 pcs"
            error={errors.packSize?.message}
            {...register("packSize")}
          />
          <Field
            label="Price per pack (৳)"
            type="number"
            inputMode="numeric"
            error={errors.price?.message}
            {...register("price")}
          />
          <Field
            label="Packs in stock"
            type="number"
            inputMode="numeric"
            error={errors.stock?.message}
            {...register("stock")}
          />
          <button
            type="submit"
            className={`${gold} self-start`}
            disabled={save.isPending}
          >
            {save.isPending ? "Saving…" : "Save product"}
          </button>
          <p className="text-xs text-muted-foreground">
            Customers see it only after you save.
          </p>
        </form>
      )}
    </section>
  );
}
