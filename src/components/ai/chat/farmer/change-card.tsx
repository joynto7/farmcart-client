"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { type Change, saveChange } from "@/lib/farmer-chat";
import { useFarmerChat } from "@/lib/farmer-chat-store";
import { taka } from "@/lib/types";
import { gold, outline, panel } from "../look";

const packs = (count: number) => `${count} ${count === 1 ? "pack" : "packs"}`;

/** A new price or stock, saved only when the farmer presses the button. */
export function ChangeCard({
  entryId,
  index,
  change,
  done,
}: {
  entryId: string;
  index: number;
  change: Change;
  done: "saved" | "kept" | undefined;
}) {
  const queryClient = useQueryClient();
  const { product, price, stock } = change;
  const mark = (state: "saved" | "kept") =>
    useFarmerChat
      .getState()
      .updateEntry(entryId, (entry) =>
        entry.role === "assistant"
          ? { ...entry, done: { ...entry.done, [index]: state } }
          : entry,
      );

  const save = useMutation({
    mutationFn: () => saveChange(change, api),
    onSuccess: (latest) => {
      if (latest) {
        useFarmerChat.getState().updateEntry(entryId, (entry) =>
          entry.role === "assistant"
            ? {
                ...entry,
                changes: entry.changes.map((old, i) =>
                  i === index ? { ...old, product: latest } : old,
                ),
              }
            : entry,
        );
        toast.info(
          "This changed while you were looking. Check and press again.",
        );
        return;
      }
      mark("saved");
      for (const key of ["my-products", "product"])
        queryClient.removeQueries({ queryKey: [key] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
    onError: (error) => toast.error(error.message),
  });

  const rows = [
    ...(price !== null
      ? [["price", taka(product.price), taka(price)] as const]
      : []),
    ...(stock !== null
      ? [["stock", packs(product.stock), packs(stock)] as const]
      : []),
  ];
  const what = rows.map(([name]) => name).join(" and ");
  const both = rows.length > 1;
  const keep = price !== null ? taka(product.price) : packs(product.stock);

  return (
    <section aria-label={`Change to ${product.name}`} className={panel}>
      <div className="flex justify-between gap-2 border-b px-3 py-2 text-sm">
        <strong className="min-w-0 truncate">
          {product.name}, {product.packSize}
        </strong>
        <span className="shrink-0 text-xs text-muted-foreground">{what}</span>
      </div>
      <dl className="px-3 py-2 text-sm">
        {rows.map(([name, now, next]) => (
          <div key={name}>
            <div className="flex justify-between gap-3 py-0.5">
              <dt>{both ? `${name} now` : "Now"}</dt>
              <dd>{now}</dd>
            </div>
            <div className="flex justify-between gap-3 py-0.5 font-bold">
              <dt>{both ? `New ${name}` : "New"}</dt>
              <dd>{next}</dd>
            </div>
          </div>
        ))}
      </dl>
      {done ? (
        <p className="px-3 pb-3 text-sm font-semibold text-primary">
          {done === "saved" ? "Saved" : "Not changed"}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 px-3 pb-3">
          <button
            type="button"
            className={gold}
            disabled={save.isPending}
            onClick={() => save.mutate()}
          >
            {both ? "Save" : `Save ${what}`}
          </button>
          <button
            type="button"
            className={outline}
            disabled={save.isPending}
            onClick={() => mark("kept")}
          >
            {both ? "Keep" : `Keep ${keep}`}
          </button>
        </div>
      )}
    </section>
  );
}
