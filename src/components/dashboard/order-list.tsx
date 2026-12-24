import { StatusBadge } from "@/components/dashboard/ui";
import { date, itemSummary, type Order, orderNumber } from "@/lib/orders";
import { taka } from "@/lib/types";

/**
 * Shows orders as a table, or as cards when the table does not fit, so the
 * buttons never leave the screen. It measures its own width and not the
 * screen's (@container), because the side menu takes room too.
 */
export function OrderList({
  table,
  cards,
}: {
  table: React.ReactNode;
  cards: React.ReactNode;
}) {
  return (
    <div className="@container">
      <div className="hidden @min-[720px]:block">{table}</div>
      <ul className="flex flex-col gap-3 @min-[720px]:hidden">{cards}</ul>
    </div>
  );
}

export function OrderCard({
  order,
  person,
  contact,
  children,
}: {
  order: Order;
  /** The farmer for a customer, the customer for a farmer. */
  person: string;
  /** Where to deliver, only for the farmer. */
  contact?: string;
  /** The buttons. */
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border p-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <p>
          <strong className="block">{orderNumber(order.id)}</strong>
          <span className="text-xs text-muted-foreground">
            {date(order.createdAt)}
          </span>
        </p>
        <StatusBadge status={order.status} />
      </div>
      <div>
        <strong className="block">{person}</strong>
        {contact && (
          <p className="break-words text-muted-foreground">{contact}</p>
        )}
        <p className="mt-1">{itemSummary(order)}</p>
      </div>
      <p className="flex justify-between border-t pt-3">
        Total
        <strong className="text-sm">{taka(order.totalAmount)}</strong>
      </p>
      <div className="flex flex-wrap gap-2 *:flex-1">{children}</div>
    </li>
  );
}
