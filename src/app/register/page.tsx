import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/components/site/auth-page";
import { EmptyOnLeave } from "@/components/site/empty-on-leave";
import { RegisterForm } from "./form";

export const metadata: Metadata = { title: "Create account" };

async function FormForRole({
  searchParams,
}: Pick<PageProps<"/register">, "searchParams">) {
  const { role } = await searchParams;
  return (
    <EmptyOnLeave>
      <RegisterForm role={role === "FARMER" ? "FARMER" : "CUSTOMER"} />
    </EmptyOnLeave>
  );
}

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <AuthPage
      title="Create your account"
      text="Buy from farmers, or sell your own produce."
    >
      <Suspense
        fallback={<div className="h-110 animate-pulse rounded-lg bg-muted" />}
      >
        <FormForRole searchParams={searchParams} />
      </Suspense>
    </AuthPage>
  );
}
