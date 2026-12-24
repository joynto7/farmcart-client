import type { Metadata } from "next";
import { NewProduct } from "./new-product";

export const metadata: Metadata = { title: "Add product" };

export default function Page() {
  return <NewProduct />;
}
