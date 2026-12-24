import type { Metadata } from "next";
import { ProfilePage } from "@/components/account/profile";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return <ProfilePage account="CUSTOMER" />;
}
