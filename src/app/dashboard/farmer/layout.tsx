import type { Metadata } from "next";
import { DashboardShell } from "@/components/shop/shell";

export const metadata: Metadata = {
  title: { default: "My farm", template: "%s · FarmCart" },
};

export default function FarmerLayout({
  children,
}: LayoutProps<"/dashboard/farmer">) {
  return <DashboardShell account="farmer">{children}</DashboardShell>;
}
