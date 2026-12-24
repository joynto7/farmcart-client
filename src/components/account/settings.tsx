"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PageTitle, RoleOnly } from "@/components/dashboard/ui";
import { Field } from "@/components/site/field";
import { useLogout } from "@/components/site/use-logout";
import { passwordHint, passwordSchema, profileQuery } from "@/lib/account";
import { api } from "@/lib/api";
import { card, cardTitle, look } from "@/lib/look";
import type { User } from "@/lib/types";

export function SettingsPage({ account }: { account: User["role"] }) {
  return (
    <RoleOnly account={account}>{(user) => <Content me={user} />}</RoleOnly>
  );
}

function Content({ me }: { me: User }) {
  const logout = useLogout();
  const profile = useQuery(profileQuery(me.id));

  return (
    <>
      <PageTitle title="Settings">Your password and this login.</PageTitle>

      <section className={`${card} flex max-w-2xl flex-col gap-4`}>
        <h2 className={cardTitle}>Password</h2>
        {profile.data?.hasPassword === false ? (
          <p className="text-muted-foreground">
            You log in with Google, so there is no password to change.
          </p>
        ) : (
          <PasswordForm />
        )}
      </section>

      <section className={`${card} flex max-w-2xl flex-col gap-4`}>
        <h2 className={cardTitle}>Session</h2>
        <p className="text-muted-foreground">Log out on this device.</p>
        <button
          type="button"
          className={`${look.outline} self-start`}
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          Log out
        </button>
      </section>
    </>
  );
}

function PasswordForm() {
  const form = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", repeat: "" },
  });
  const change = useMutation({
    mutationFn: (body: object) => api("/auth/password", body, "PATCH"),
    onSuccess: () => {
      form.reset();
      toast.success("Password changed");
    },
    onError: (error) => toast.error(error.message),
  });
  const { errors } = form.formState;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(({ currentPassword, newPassword }) =>
        change.mutate({ currentPassword, newPassword }),
      )}
      className="flex flex-col gap-4"
    >
      <Field
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...form.register("currentPassword")}
      />
      <Field
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={passwordHint}
        error={errors.newPassword?.message}
        {...form.register("newPassword")}
      />
      <Field
        label="Repeat new password"
        type="password"
        autoComplete="new-password"
        error={errors.repeat?.message}
        {...form.register("repeat")}
      />
      <button
        type="submit"
        disabled={change.isPending}
        className={`${look.primary} self-start`}
      >
        {change.isPending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
