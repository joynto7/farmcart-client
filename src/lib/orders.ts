export const statuses = {
  PENDING: {
    label: "Awaiting payment",
    className: "bg-sand text-amber-ink",
  },
  PAID: { label: "Paid", className: "bg-sky-tint text-blue-ink" },
  APPROVED: { label: "Approved", className: "bg-lilac text-violet-ink" },
  COMPLETED: { label: "Completed", className: "bg-mint text-green-ink" },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-mist text-muted-foreground",
  },
} as const;

export type OrderStatus = keyof typeof statuses;
export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_DUE";

export type Order = {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  phone: string;
  address: string;
  createdAt: string;
  farmer: { name: string };
  customer: { name: string; email: string };
  items: {
    id: string;
    productId: string;
    product: { imageUrl: string };
    name: string;
    packSize: string;
    price: number;
    quantity: number;
  }[];
  payments: {
    id: string;
    status: PaymentStatus;
    amount: number;
    createdAt: string;
  }[];
};

export type OrderList = {
  orders: Order[];
  total: number;
  page: number;
  totalPages: number;
};

export const orderNumber = (id: string) => `#${id.slice(0, 6).toUpperCase()}`;
export const itemSummary = (order: Order) =>
  order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ");
export const date = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/**
 * After paying, the result comes back in the address (?payment=success), where
 * anyone can type it. So the order itself decides if the message is true.
 */
export function noticeIsTrue(
  result: string | null,
  order?: Pick<Order, "status" | "payments">,
) {
  switch (result) {
    case "success":
      return ["PAID", "APPROVED", "COMPLETED"].includes(order?.status ?? "");
    case "refund":
      return Boolean(
        order?.payments.some((payment) => payment.status === "REFUND_DUE"),
      );
    case "failed":
    case "cancelled":
      return !order || order.status === "PENDING";
    default:
      return result === "error";
  }
}

/** What a farm really sold. The API sends a farmer only orders that were paid. */
export function farmSales(orders: Pick<Order, "status" | "items">[]) {
  const sold = orders.filter((order) => order.status !== "CANCELLED");
  return {
    packs: sold
      .flatMap((order) => order.items)
      .reduce((sum, item) => sum + item.quantity, 0),
    completed: sold.filter((order) => order.status === "COMPLETED").length,
  };
}
