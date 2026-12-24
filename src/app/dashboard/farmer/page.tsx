import type { Metadata } from "next";
import { Overview } from "./overview";

export const metadata: Metadata = { title: "My farm" };

export default function Page() {
  return <Overview />;
}
