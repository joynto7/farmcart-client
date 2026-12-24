import type { Metadata } from "next";
import { EditProduct } from "./edit-product";

export const metadata: Metadata = { title: "Edit product" };

export default function Page() {
  return <EditProduct />;
}
