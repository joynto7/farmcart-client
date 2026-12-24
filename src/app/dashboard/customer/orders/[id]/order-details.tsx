"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { DeliveryFields } from "@/components/customer/delivery-fields";
import { PaymentNotice } from "@/components/customer/payment-notice";
import { useOrder, useOrderActions } from "@/components/customer/use-orders";
import {
  ConfirmButton,
  LoadError,
  Loading,
  RoleOnly,
  StatusBadge,
} from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { type Delivery, deliverySchema } from "@/lib/delivery";
import { look, textLink } from "@/lib/look";
import {
  date,
  type Order,
  orderNumber,
  type PaymentStatus,
} from "@/lib/orders";
import { taka } from "@/lib/types";

const box = "flex flex-col gap-3.5 rounded-2xl border p-5";
const h2 = "text-lg font-bold";
const th = "px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground";

const paymentLabels: Record<PaymentStatus, string> = {
  PENDING: "Not finished",
  PAID: "Paid",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  REFUND_DUE: "Refund due",
};

function Progress({ order }: { order: Order }) {
  if (order.status === "CANCELLED") {
    const refund = order.payments.some(
      (payment) => payment.status === "REFUND_DUE",
    );
    return (
      <p className="rounded-2xl border bg-mist px-5 py-4">
        This order was cancelled.
        {refund && " Your payment is marked for a refund."}
      </p>
    );
  }

  const done = { PENDING: 1, PAID: 2, APPROVED: 3, COMPLETED: 4 }[order.status];
  const steps = [
    ["Order placed", date(order.createdAt)],
    ["Payment", done >= 2 ? "Paid" : "Waiting for you"],
    ["Approved", "By the farmer"],
    ["Completed", "Order finished"],
  ];

  return (
    <ol
      aria-label="Order progress"
      className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4 rounded-2xl border p-4.5"
    >
      {steps.map(([title, note], index) => (
        <li
          key={title}
          aria-current={index === done ? "step" : undefined}
          className="flex gap-2.5"
        >
          <span
            aria-hidden="true"
            className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${index < done ? "border-primary bg-primary text-primary-foreground" : index === done ? "border-marigold bg-marigold" : "text-muted-foreground"}`}
          >
            {index < done ? "✓" : index + 1}
          </span>
          <span className="flex flex-col">
            <strong className="text-sm">{title}</strong>
            <span className="text-xs text-muted-foreground">{note}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function DeliveryBox({ order }: { order: Order }) {
  const { update } = useOrderActions();
  const { register, handleSubmit, formState } = useForm<Delivery>({
    resolver: zodResolver(deliverySchema),
    defaultValues: { phone: order.phone, address: order.address },
  });

  if (order.status !== "PENDING") {
    return (
      <section className={box}>
        <h2 className={h2}>Delivery details</h2>
        <p>{order.phone}</p>
        <p className="whitespace-pre-line text-muted-foreground">
          {order.address}
        </p>
      </section>
    );
  }

  return (
    <form
      noValidate
      className={box}
      onSubmit={handleSubmit((values) =>
        update.mutate({ id: order.id, ...values }),
      )}
    >
      <h2 className={h2}>Delivery details</h2>
      <DeliveryFields register={register} errors={formState.errors} />
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-xs text-muted-foreground">
          You can change these until you pay.
        </span>
        <Button
          type="submit"
          variant="outline"
          className="h-11 border-[1.5px] border-primary text-sm font-semibold text-primary"
          disabled={update.isPending}
        >
          Save changes
        </Button>
      </div>
    </form>
  );
}

function Content({ id }: { id: string }) {
  const { data: order, error } = useOrder(id);
  const { pay, cancel } = useOrderActions();
  if (error) return <LoadError error={error} />;
  if (!order) return <Loading />;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link
          href="/dashboard/customer/orders"
          className={`${textLink} self-start`}
        >
          Back to my orders
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold">Order {orderNumber(order.id)}</h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-muted-foreground">
          Placed on {date(order.createdAt)} · Sold by{" "}
          <strong className="text-foreground">{order.farmer.name}</strong>
        </p>
      </div>
      <PaymentNotice order={order} />
      <Progress order={order} />
      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-5">
          <section className="overflow-hidden rounded-2xl border">
            <h2 className={`${h2} px-5 py-4`}>Items</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-100 border-collapse text-sm">
                <thead>
                  <tr>
                    <th className={th}>Product</th>
                    <th className={th}>Price</th>
                    <th className={th}>Qty</th>
                    <th className={`${th} text-right`}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-t">
                      <td className="px-4 py-3">
                        <strong className="block">{item.name}</strong>
                        <span className="text-xs text-muted-foreground">
                          {item.packSize}
                        </span>
                      </td>
                      <td className="px-4 py-3">{taka(item.price)}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3 text-right font-bold">
                        {taka(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t px-4 py-3.5">
              <strong>Order total</strong>
              <strong className="text-2xl">{taka(order.totalAmount)}</strong>
            </div>
          </section>
          <DeliveryBox order={order} />
        </div>
        <div className="flex flex-[1_1_240px] flex-col gap-5">
          {order.status === "PENDING" && (
            <section className={box}>
              <h2 className={h2}>Payment</h2>
              <p className="text-sm text-muted-foreground">
                The farmer sees this order only after you pay.
              </p>
              <Button
                disabled={pay.isPending}
                onClick={() => pay.mutate(order.id)}
              >
                Pay {taka(order.totalAmount)}
              </Button>
              <ConfirmButton
                label="Cancel order"
                className={look.rowDanger}
                title="Cancel this order?"
                text="You cannot undo this."
                confirm="Cancel order"
                onConfirm={() => cancel.mutate(order.id)}
                disabled={cancel.isPending}
              />
            </section>
          )}
          {order.payments.length > 0 && (
            <section className={box}>
              <h2 className={h2}>Payment attempts</h2>
              <ul className="flex flex-col gap-3 text-sm">
                {order.payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex items-center justify-between gap-2.5"
                  >
                    <span>
                      <strong className="block">{taka(payment.amount)}</strong>
                      <span className="text-muted-foreground">
                        {date(payment.createdAt)}
                      </span>
                    </span>
                    <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-semibold">
                      {paymentLabels[payment.status]}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

export function OrderDetails() {
  const { id } = useParams<{ id: string }>();
  return <RoleOnly account="CUSTOMER">{() => <Content id={id} />}</RoleOnly>;
}
