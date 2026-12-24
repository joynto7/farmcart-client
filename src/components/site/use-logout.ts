"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { useChat } from "@/lib/chat-store";
import { useFarmerChat } from "@/lib/farmer-chat-store";

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api("/auth/logout", {}),
    onSuccess: () => {
      // Nothing of this account stays behind for the next person.
      useCart.getState().clear();
      useChat.getState().clear();
      useFarmerChat.getState().clear();
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "me",
      });
      queryClient.setQueryData(["me"], null);
    },
    onError: (error) => toast.error(error.message),
  });
}
