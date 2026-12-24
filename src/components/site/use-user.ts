"use client";

import { useQuery } from "@tanstack/react-query";
import { api, orVisitor } from "@/lib/api";
import type { User } from "@/lib/types";

/**
 * The logged-in user, or null for a visitor. A request that fails for another
 * reason keeps the last answer, so a weak signal does not look like a logout.
 */
export function useUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () =>
      api<{ user: User }>("/auth/me")
        .then((data) => data.user)
        .catch(orVisitor),
    retry: false,
  });
}
