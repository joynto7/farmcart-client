"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";

export function useAiStatus() {
  return useQuery({
    queryKey: ["ai-status"],
    queryFn: () => api<{ enabled: boolean; company: string }>("/ai/status"),
    staleTime: 60_000,
  });
}

/** True when the backend has AI switched on. AI buttons hide otherwise. */
export const useAiEnabled = () => useAiStatus().data?.enabled ?? false;

/** Who receives what is typed: Anthropic or Google, for the privacy notices. */
export const useAiCompany = () =>
  useAiStatus().data?.company ?? "our AI provider";

export type Draft = {
  name: string;
  category: Product["category"];
  description: string;
};

export type Basket = {
  farmer: { id: string; name: string };
  distanceKm: number | null;
  items: { product: Product; quantity: number }[];
  total: number;
  overBudget: boolean;
};

export type Answer = {
  message: string;
  budget: number | null;
  baskets: Basket[];
};
