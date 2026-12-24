"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  Badge,
  Chips,
  Empty,
  LoadError,
  Loading,
  Pager,
  PageTitle,
  RoleOnly,
  Table,
} from "@/components/dashboard/ui";
import { api } from "@/lib/api";
import { cell } from "@/lib/look";
import { date, orderNumber, type PaymentStatus } from "@/lib/orders";
import { taka } from "@/lib/types";

type PaymentRow = {
  id: string;
  transactionId: string;
  amount: number;
  status: PaymentStatus;
  method: string | null;
  createdAt: string;
  order: {
    id: string;
    customer: { name: string };
    farmer: { name: string };
  };
};

const looks: Record<PaymentStatus, [string, string]> = {
  PAID: ["Paid", "bg-sky-tint text-blue-ink"],
  PENDING: ["Pending", "bg-sand text-amber-ink"],
  FAILED: ["Failed", "bg-mist text-muted-foreground"],
  CANCELLED: ["Cancelled", "bg-mist text-muted-foreground"],
  REFUND_DUE: ["Refund due", "bg-blush text-red-ink"],
};

const filters: [PaymentStatus | undefined, string][] = [
  [undefined, "All"],
  ...(Object.keys(looks) as PaymentStatus[]).map(
    (status): [PaymentStatus, string] => [status, looks[status][0]],
  ),
];

function Content() {
  // The overview's "View refunds" link opens this page already filtered.
  const asked = useSearchParams().get("status") as PaymentStatus | null;
  const [status, setStatus] = useState(
    asked && asked in looks ? asked : undefined,
  );
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  const list = useQuery({
    queryKey: ["payments", query.toString()],
    queryFn: () =>
      api<{ payments: PaymentRow[]; totalPages: number }>(`/payments?${query}`),
  });

  return (
    <>
      <PageTitle title="Payments">
        Every payment attempt. Refunds are sent from the SSLCommerz panel.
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
      ) : list.data.payments.length === 0 ? (
        <Empty>No payments here.</Empty>
      ) : (
        <Table
          heads={[
            "Transaction",
            "Order",
            "Customer and farmer",
            "Amount",
            "Method",
            "Status",
          ]}
          className="min-w-190 text-sm"
        >
          {list.data.payments.map((payment) => (
            <tr key={payment.id}>
              <td className={cell}>
                <strong className="block break-all">
                  {payment.transactionId}
                </strong>
                <span className="text-xs text-muted-foreground">
                  {date(payment.createdAt)}
                </span>
              </td>
              <td className={`${cell} whitespace-nowrap`}>
                {orderNumber(payment.order.id)}
              </td>
              <td className={cell}>
                <strong className="block">{payment.order.customer.name}</strong>
                <span className="text-xs text-muted-foreground">
                  from {payment.order.farmer.name}
                </span>
              </td>
              <td className={`${cell} whitespace-nowrap font-bold`}>
                {taka(payment.amount)}
              </td>
              <td className={cell}>{payment.method ?? "—"}</td>
              <td className={cell}>
                <Badge className={looks[payment.status][1]}>
                  {looks[payment.status][0]}
                </Badge>
              </td>
            </tr>
          ))}
        </Table>
      )}
      <Pager
        page={page}
        totalPages={list.data?.totalPages ?? 0}
        onChange={setPage}
      />
    </>
  );
}

export function Payments() {
  return <RoleOnly account="ADMIN">{() => <Content />}</RoleOnly>;
}
