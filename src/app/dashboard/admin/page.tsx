import type { Metadata } from "next";
import { Overview } from "./overview";

export const metadata: Metadata = { title: "Admin" };

export default function Page() {
  return <Overview />;
}
