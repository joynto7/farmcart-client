import type { Metadata } from "next";
import { DashboardShell } from "@/components/shop/shell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · FarmCart" },
};

export default function AdminLayout({
  children,
}: LayoutProps<"/dashboard/admin">) {
  return <DashboardShell account="admin">{children}</DashboardShell>;
}
