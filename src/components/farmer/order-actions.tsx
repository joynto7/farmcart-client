"use client";

import { ConfirmButton } from "@/components/dashboard/ui";
import { look } from "@/lib/look";
import { type Order, orderNumber } from "@/lib/orders";
import { useStatusChange } from "./use-status";

export function OrderActions({ order }: { order: Order }) {
  const change = useStatusChange();
  const number = orderNumber(order.id);
  const set = (status: string) => change.mutate({ id: order.id, status });

  if (order.status === "PAID")
    return (
      <>
        <ConfirmButton
          label="Decline"
          ariaLabel={`Decline order ${number}`}
          title={`Decline order ${number}?`}
          text="The order is cancelled and the customer's money is marked for a refund."
          confirm="Decline order"
          onConfirm={() => set("CANCELLED")}
          disabled={change.isPending}
        />
        <button
          type="button"
          className={look.rowPrimary}
          disabled={change.isPending}
          onClick={() => set("APPROVED")}
        >
          Approve
        </button>
      </>
    );
  if (order.status === "APPROVED")
    return (
      <button
        type="button"
        className={look.rowPrimary}
        disabled={change.isPending}
        onClick={() => set("COMPLETED")}
      >
        Mark completed
      </button>
    );
  const refund = order.payments.some(
    (payment) => payment.status === "REFUND_DUE",
  );
  return (
    <span className="flex min-h-11 items-center text-xs text-muted-foreground">
      {refund ? "Refund due" : "No action"}
    </span>
  );
}
