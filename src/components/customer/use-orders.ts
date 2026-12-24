"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Order, OrderList, OrderStatus } from "@/lib/orders";

export function useOrders(page: number, limit: number, status?: OrderStatus) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (status) query.set("status", status);
  return useQuery({
    queryKey: ["orders", page, limit, status],
    queryFn: () => api<OrderList>(`/orders?${query}`),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () =>
      api<{ order: Order }>(`/orders/${encodeURIComponent(id)}`).then(
        (data) => data.order,
      ),
    retry: false,
  });
}

export function useOrderStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: () =>
      api<{
        ordersByStatus: Partial<Record<OrderStatus, number>>;
        totalSpent: number;
      }>("/stats/customer"),
  });
}

/** Pay, cancel, remove and edit. Every change reloads what is on screen. */
export function useOrderActions() {
  const queryClient = useQueryClient();
  const reload = () =>
    Promise.all(
      ["orders", "order", "stats"].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  const shared = {
    onSettled: reload,
    onError: (error: Error) => void toast.error(error.message),
  };

  const pay = useMutation({
    mutationFn: (id: string) =>
      api<{ url: string }>(`/payments/orders/${id}`, {}),
    onSuccess: ({ url }) => window.location.assign(url),
    ...shared,
  });
  const cancel = useMutation({
    mutationFn: (id: string) =>
      api(`/orders/${id}/status`, { status: "CANCELLED" }, "PATCH"),
    ...shared,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api(`/orders/${id}`, undefined, "DELETE"),
    ...shared,
  });
  const update = useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      phone: string;
      address: string;
    }) => api(`/orders/${id}`, body, "PATCH"),
    ...shared,
    onSuccess: () => void toast.success("Delivery details saved"),
  });

  return { pay, cancel, remove, update };
}
