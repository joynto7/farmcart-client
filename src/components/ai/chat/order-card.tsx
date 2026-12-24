"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { DeliveryFields } from "@/components/customer/delivery-fields";
import { useOrder, useOrderActions } from "@/components/customer/use-orders";
import { ConfirmButton } from "@/components/dashboard/ui";
import { statusOf } from "@/lib/api";
import { type ChatOrder, orderActions, orderIsLost } from "@/lib/chat";
import { type Delivery, deliverySchema } from "@/lib/delivery";
import { date, type Order, type OrderStatus, orderNumber } from "@/lib/orders";
import { taka } from "@/lib/types";
import { gold, outline, panel } from "./look";

const steps = ["Placed", "Paid", "Approved", "Completed"];
const reached = { PENDING: 1, PAID: 2, APPROVED: 3, COMPLETED: 4 } as const;

function Progress({ status }: { status: Exclude<OrderStatus, "CANCELLED"> }) {
  const done = reached[status];
  return (
    <ol
      aria-label={`Order progress: step ${done} of 4`}
      className="flex gap-1 px-3 pt-2.5"
    >
      {steps.map((name, index) => (
        <li
          key={name}
          className={`flex flex-1 flex-col items-center gap-1 text-xs ${index < done ? "font-bold text-primary" : "text-muted-foreground"}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-full rounded-full ${index < done ? "bg-primary" : "bg-muted"}`}
          />
          {name}
        </li>
      ))}
    </ol>
  );
}

function AddressForm({
  order,
  onSave,
  onClose,
}: {
  order: Order;
  onSave: (values: Delivery) => void;
  onClose: () => void;
}) {
  const { register, handleSubmit, formState } = useForm<Delivery>({
    resolver: zodResolver(deliverySchema),
    defaultValues: { phone: order.phone, address: order.address },
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        onSave(values);
        onClose();
      })}
      className="flex flex-col gap-3 px-3 pt-3"
    >
      <DeliveryFields register={register} errors={formState.errors} />
      <div className="flex gap-2">
        <button type="submit" className={gold}>
          Save
        </button>
        <button type="button" className={outline} onClick={onClose}>
          Close
        </button>
      </div>
    </form>
  );
}

function note(status: OrderStatus, farm: string, refund: boolean) {
  if (status === "PENDING")
    return "Pay opens the SSLCommerz payment page. Never type card or wallet numbers in the chat.";
  if (status === "PAID")
    return `Waiting for ${farm} to approve. Only the farm can cancel a paid order.`;
  if (status === "APPROVED") return `${farm} approved it.`;
  if (status === "COMPLETED") return "Finished.";
  return refund
    ? "Cancelled. Your payment is marked for a refund."
    : "Cancelled.";
}

/** One order, as it is right now. */
export function OrderCard({
  orderId,
  initial,
  onSend,
}: {
  orderId: string;
  /** Shown until the latest copy arrives. */
  initial?: ChatOrder;
  onSend: (text: string) => void;
}) {
  const query = useOrder(orderId);
  const { pay, cancel, update } = useOrderActions();
  const [editing, setEditing] = useState(false);
  const order = query.data ?? initial;

  // A failed refresh keeps the last copy, with its Pay and Cancel buttons.
  if (query.isError && orderIsLost(!!order, statusOf(query.error)))
    return (
      <p className={`${panel} px-3 py-3 text-sm`}>
        Order {orderNumber(orderId)} could not be loaded.{" "}
        <Link href="/dashboard/customer/orders" className="underline">
          See my orders
        </Link>
      </p>
    );
  if (!order) return <p className={`${panel} px-3 py-3 text-sm`}>Loading…</p>;

  const full = query.data;
  const refund = !!full?.payments.some((p) => p.status === "REFUND_DUE");
  const names = order.items
    .map((item) => `${item.quantity} x ${item.name}`)
    .join(", ");

  return (
    <section aria-label={`Order from ${order.farmer.name}`} className={panel}>
      <div className="flex justify-between gap-2 border-b px-3 py-2 text-sm">
        <strong>
          {order.farmer.name}, {taka(order.totalAmount)}
        </strong>
        <span className="text-xs text-muted-foreground">
          {date(order.createdAt)}
        </span>
      </div>
      {order.status !== "CANCELLED" && <Progress status={order.status} />}
      <p className="wrap-break-word px-3 pt-2 text-sm">{names}</p>
      <p className="px-3 pt-1 text-xs leading-relaxed text-muted-foreground">
        {note(order.status, order.farmer.name, refund)}
      </p>
      {editing && full && full.status === "PENDING" && (
        <AddressForm
          order={full}
          onSave={(values) => update.mutate({ id: orderId, ...values })}
          onClose={() => setEditing(false)}
        />
      )}
      <div className="flex flex-wrap gap-2 p-3">
        {orderActions(order.status).map((action) => {
          if (action === "pay")
            return (
              <button
                key={action}
                type="button"
                className={gold}
                disabled={pay.isPending}
                onClick={() => pay.mutate(orderId)}
              >
                {pay.isPending ? "Opening…" : `Pay ${taka(order.totalAmount)}`}
              </button>
            );
          if (action === "edit")
            return (
              <button
                key={action}
                type="button"
                className={outline}
                disabled={!full}
                onClick={() => setEditing((open) => !open)}
              >
                Change address
              </button>
            );
          if (action === "cancel")
            return (
              <ConfirmButton
                key={action}
                label="Cancel order"
                title="Cancel this order?"
                text="The farm will not receive it."
                confirm="Cancel order"
                disabled={cancel.isPending}
                className={outline}
                onConfirm={() => cancel.mutate(orderId)}
              />
            );
          if (action === "again")
            return (
              <button
                key={action}
                type="button"
                className={outline}
                onClick={() =>
                  onSend(`Order this again from ${order.farmer.name}: ${names}`)
                }
              >
                Order again
              </button>
            );
          return (
            <Link
              key={action}
              href={`/dashboard/customer/orders/${orderId}`}
              className={outline}
            >
              See details
            </Link>
          );
        })}
      </div>
    </section>
  );
}
