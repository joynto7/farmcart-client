"use client";

import { useState } from "react";
import { OrdersTable } from "@/components/customer/orders-table";
import { PaymentNotice } from "@/components/customer/payment-notice";
import { useOrders } from "@/components/customer/use-orders";
import {
  Chips,
  Empty,
  LoadError,
  Loading,
  Pager,
  PageTitle,
  RoleOnly,
} from "@/components/dashboard/ui";
import { type OrderStatus, statuses } from "@/lib/orders";

function Content() {
  const [status, setStatus] = useState<OrderStatus>();
  const [page, setPage] = useState(1);
  const list = useOrders(page, 10, status);
  const totalPages = list.data?.totalPages ?? 0;

  // Removing the last order of a page would leave it empty.
  if (list.data && page > Math.max(totalPages, 1))
    setPage(Math.max(totalPages, 1));

  const filters: [OrderStatus | undefined, string][] = [
    [undefined, "All"],
    ...(Object.keys(statuses) as OrderStatus[]).map(
      (value): [OrderStatus, string] => [value, statuses[value].label],
    ),
  ];

  return (
    <>
      <PageTitle title="My orders">
        Track, pay for or cancel your orders.
      </PageTitle>
      <PaymentNotice />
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
        <OrdersTable orders={list.data.orders} />
      )}
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}

export function MyOrders() {
  return <RoleOnly account="CUSTOMER">{() => <Content />}</RoleOnly>;
}
