"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { afterLogin } from "@/lib/after-login";
import { api } from "@/lib/api";
import { useCart } from "@/lib/cart";
import type { User } from "@/lib/types";

/** Login, register and Google sign-in all return the user and set the cookie. */
export function useAuth(
  path: "/auth/login" | "/auth/register" | "/auth/google",
) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (body: object) => api<{ user: User }>(path, body),
    onSuccess: ({ user }) => {
      queryClient.setQueryData(["me"], user);
      const next = new URLSearchParams(window.location.search).get("next");
      const cartHasItems = useCart.getState().items.length > 0;
      router.push(afterLogin(next, user.role, cartHasItems));
    },
  });
}
