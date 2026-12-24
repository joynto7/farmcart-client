import type { Metadata } from "next";
import { AuthPage } from "@/components/site/auth-page";
import { EmptyOnLeave } from "@/components/site/empty-on-leave";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthPage
      title="Welcome back"
      text="One login for customers, farmers and admins."
    >
      <EmptyOnLeave>
        <LoginForm />
      </EmptyOnLeave>
    </AuthPage>
  );
}
