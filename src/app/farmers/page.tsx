import type { Metadata } from "next";
import { ShopShell } from "@/components/shop/shell";
import { Farmers } from "./farmers";

export const metadata: Metadata = { title: "Farmers near you" };

export default function Page() {
  return (
    <ShopShell search="/farmers">
      <Farmers />
    </ShopShell>
  );
}
