import type { Metadata } from "next";
import { DashboardShell } from "@/components/shop/shell";

export const metadata: Metadata = {
  title: { default: "My account", template: "%s · FarmCart" },
};

export default function CustomerLayout({
  children,
}: LayoutProps<"/dashboard/customer">) {
  return <DashboardShell account="customer">{children}</DashboardShell>;
}
