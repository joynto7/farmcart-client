import type { Metadata } from "next";
import { LocationPage } from "@/components/farm/location-form";

export const metadata: Metadata = { title: "Farm location" };

export default function Page() {
  return <LocationPage />;
}
