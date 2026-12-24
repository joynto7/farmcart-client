"use client";

import { useState } from "react";
import { useOrders } from "@/components/customer/use-orders";
import { OrderCard, OrderList } from "@/components/dashboard/order-list";
import {
  Chips,
  Empty,
  LoadError,
  Loading,
  Pager,
  PageTitle,
  RoleOnly,
  StatusBadge,
  Table,
} from "@/components/dashboard/ui";
import { OrderActions } from "@/components/farmer/order-actions";
import { cell } from "@/lib/look";
import { date, itemSummary, type OrderStatus, orderNumber } from "@/lib/orders";
import { taka } from "@/lib/types";

// Farmers never see unpaid orders, so there is no "Awaiting payment" filter.
const filters: [OrderStatus | undefined, string][] = [
  [undefined, "All"],
  ["PAID", "Paid"],
  ["APPROVED", "Approved"],
  ["COMPLETED", "Completed"],
  ["CANCELLED", "Cancelled"],
];

function Content() {
  const [status, setStatus] = useState<OrderStatus>();
  const [page, setPage] = useState(1);
  const list = useOrders(page, 10, status);
  const totalPages = list.data?.totalPages ?? 0;

  if (list.data && page > Math.max(totalPages, 1))
    setPage(Math.max(totalPages, 1));

  return (
    <>
      <PageTitle title="Orders">
        Orders appear here after the customer pays.
      </PageTitle>
      <Chips
        options={filters}
        value={status}
        onChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />
      {list.error ? (
        <LoadError error={list.error} />
      ) : !list.data ? (
        <Loading />
      ) : list.data.orders.length === 0 ? (
        <Empty>No orders here.</Empty>
      ) : (
        <OrderList
          table={
            <Table
              heads={[
                "Order",
                "Customer and delivery",
                "Items",
                "Total",
                "Status",
                "Actions",
              ]}
              className="min-w-180 text-sm"
            >
              {list.data.orders.map((order) => (
                <tr key={order.id}>
                  <td className={`${cell} whitespace-nowrap`}>
                    <strong className="block">{orderNumber(order.id)}</strong>
                    <span className="text-xs text-muted-foreground">
                      {date(order.createdAt)}
                    </span>
                  </td>
                  <td className={cell}>
                    <strong className="block">{order.customer.name}</strong>
                    <span className="text-xs text-muted-foreground">
                      {order.phone} · {order.address}
                    </span>
                  </td>
                  <td className={cell}>{itemSummary(order)}</td>
                  <td className={`${cell} whitespace-nowrap font-bold`}>
                    {taka(order.totalAmount)}
                  </td>
                  <td className={cell}>
                    <StatusBadge status={order.status} />
                  </td>
                  <td className={cell}>
                    <div className="flex justify-end gap-1">
                      <OrderActions order={order} />
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          }
          cards={list.data.orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              person={order.customer.name}
              contact={`${order.phone} · ${order.address}`}
            >
              <OrderActions order={order} />
            </OrderCard>
          ))}
        />
      )}
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}

export function FarmerOrders() {
  return <RoleOnly account="FARMER">{() => <Content />}</RoleOnly>;
}
