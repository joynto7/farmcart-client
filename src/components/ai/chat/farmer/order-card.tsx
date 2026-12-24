"use client";

import Link from "next/link";
import { useOrder } from "@/components/customer/use-orders";
import { ConfirmButton } from "@/components/dashboard/ui";
import { useStatusChange } from "@/components/farmer/use-status";
import { statusOf } from "@/lib/api";
import { orderIsLost } from "@/lib/chat";
import type { FarmerOrder } from "@/lib/farmer-chat";
import { orderNumber, statuses } from "@/lib/orders";
import { taka } from "@/lib/types";
import { gold, outline, panel } from "../look";

/** One paid order, as it is right now. */
export function FarmerOrderCard({ order }: { order: FarmerOrder }) {
  const query = useOrder(order.id);
  const change = useStatusChange();
  const full = query.data;
  const status = full?.status ?? order.status;
  const name = full?.customer.name ?? order.customerName;
  const set = (next: string) => change.mutate({ id: order.id, status: next });

  if (query.isError && orderIsLost(true, statusOf(query.error)))
    return (
      <p className={`${panel} px-3 py-3 text-sm`}>
        Order {orderNumber(order.id)} could not be loaded.
      </p>
    );

  const refund = full?.payments.some((p) => p.status === "REFUND_DUE");
  const items = order.items
    .map((item) => `${item.quantity} x ${item.name}, ${item.packSize}`)
    .join("; ");

  return (
    <section aria-label={`Order from ${name}`} className={panel}>
      <div className="flex justify-between gap-2 border-b px-3 py-2 text-sm">
        <strong className="min-w-0 truncate">Order from {name}</strong>
        <span className="shrink-0 text-xs text-muted-foreground">
          {statuses[status].label.toLowerCase()}
          {refund && ", refund due"}
        </span>
      </div>
      <p className="wrap-break-word px-3 pt-2 text-sm">
        {items}. <strong>{taka(order.totalAmount)}</strong>
      </p>
      <div className="flex flex-wrap items-center gap-2 p-3">
        {status === "PAID" && (
          <>
            <button
              type="button"
              className={gold}
              disabled={change.isPending}
              onClick={() => set("APPROVED")}
            >
              Approve
            </button>
            <ConfirmButton
              label="Cancel and refund"
              title={`Cancel order ${orderNumber(order.id)}?`}
              text="The order is cancelled and the customer's money is marked for a refund."
              confirm="Cancel order"
              onConfirm={() => set("CANCELLED")}
              disabled={change.isPending}
              className={outline}
            />
          </>
        )}
        {status === "APPROVED" && (
          <button
            type="button"
            className={gold}
            disabled={change.isPending}
            onClick={() => set("COMPLETED")}
          >
            Mark completed
          </button>
        )}
        <Link
          href="/dashboard/farmer/orders"
          className="ml-auto inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary underline"
        >
          Details
        </Link>
      </div>
    </section>
  );
}
