"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";

/** Approve, decline and complete. */
export function useStatusChange() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api<{ message: string }>(`/orders/${id}/status`, { status }, "PATCH"),
    onSuccess: ({ message }) => void toast.success(message),
    onError: (error) => toast.error(error.message),
    onSettled: () =>
      Promise.all(
        ["orders", "order", "stats"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  });
}
