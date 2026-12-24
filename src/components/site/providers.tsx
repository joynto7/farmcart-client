"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Toaster } from "@/components/ui/sonner";
import { useCart } from "@/lib/cart";

// Zod is faster when it may build code from text, but our security policy
// (next.config.ts) forbids that. This stops it from trying on every form.
z.config({ jitless: true });

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());

  // Read the saved cart after the first render, so server and browser HTML match.
  useEffect(() => {
    useCart.persist.rehydrate();
  }, []);

  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
