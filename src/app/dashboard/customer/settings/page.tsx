import type { Metadata } from "next";
import { SettingsPage } from "@/components/account/settings";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <SettingsPage account="CUSTOMER" />;
}
