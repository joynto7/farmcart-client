"use client";

import Link from "next/link";
import { OrderCard, OrderList } from "@/components/dashboard/order-list";
import { ConfirmButton, StatusBadge } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { look } from "@/lib/look";
import { date, itemSummary, type Order, orderNumber } from "@/lib/orders";
import { taka } from "@/lib/types";
import { useOrderActions } from "./use-orders";

const th =
  "px-2.5 py-2.5 text-left text-xs font-semibold text-muted-foreground";
const td = "border-t px-2.5 py-2.5 align-middle";

export function OrdersTable({ orders }: { orders: Order[] }) {
  const { pay, cancel, remove } = useOrderActions();

  function actions(order: Order) {
    const number = orderNumber(order.id);
    return (
      <>
        {order.status === "PENDING" && (
          <ConfirmButton
            label="Cancel"
            ariaLabel={`Cancel order ${number}`}
            title={`Cancel order ${number}?`}
            text="You cannot undo this."
            confirm="Cancel order"
            onConfirm={() => cancel.mutate(order.id)}
            disabled={cancel.isPending}
          />
        )}
        {order.status === "CANCELLED" && (
          <ConfirmButton
            label="Remove"
            ariaLabel={`Remove order ${number} from history`}
            title={`Remove order ${number}?`}
            text="It will disappear from your order history."
            confirm="Remove"
            onConfirm={() => remove.mutate(order.id)}
            disabled={remove.isPending}
          />
        )}
        <Link
          href={`/dashboard/customer/orders/${order.id}`}
          aria-label={`View details of order ${number}`}
          className={look.rowOutline}
        >
          View
        </Link>
        {order.status === "PENDING" && (
          <Button
            className="h-11 border-0 px-2.5 text-sm font-semibold"
            disabled={pay.isPending}
            onClick={() => pay.mutate(order.id)}
          >
            Pay now
          </Button>
        )}
      </>
    );
  }

  const table = (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full min-w-165 border-collapse text-sm">
        <thead className="bg-surface">
          <tr>
            <th className={th}>Order</th>
            <th className={th}>Farmer and items</th>
            <th className={th}>Total</th>
            <th className={th}>Status</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const number = orderNumber(order.id);
            return (
              <tr key={order.id}>
                <td className={`${td} whitespace-nowrap`}>
                  <strong className="block">{number}</strong>
                  <span className="text-xs text-muted-foreground">
                    {date(order.createdAt)}
                  </span>
                </td>
                <td className={td}>
                  <strong className="block">{order.farmer.name}</strong>
                  <span className="text-xs text-muted-foreground">
                    {itemSummary(order)}
                  </span>
                </td>
                <td className={`${td} whitespace-nowrap font-bold`}>
                  {taka(order.totalAmount)}
                </td>
                <td className={td}>
                  <StatusBadge status={order.status} />
                </td>
                <td className={td}>
                  <div className="flex justify-end gap-1">{actions(order)}</div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
  const cards = orders.map((order) => (
    <OrderCard key={order.id} order={order} person={order.farmer.name}>
      {actions(order)}
    </OrderCard>
  ));
  return <OrderList table={table} cards={cards} />;
}
