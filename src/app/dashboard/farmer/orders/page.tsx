import type { Metadata } from "next";
import { FarmerOrders } from "./farmer-orders";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return <FarmerOrders />;
}
