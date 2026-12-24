import type { Metadata } from "next";
import { OrderDetails } from "./order-details";

export const metadata: Metadata = { title: "Order details" };

export default function OrderPage() {
  return <OrderDetails />;
}
