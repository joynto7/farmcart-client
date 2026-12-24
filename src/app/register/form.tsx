"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, Tractor, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthInput } from "@/components/site/auth-input";
import { AuthLink } from "@/components/site/auth-link";
import {
  Divider,
  GoogleButton,
  googleEnabled,
} from "@/components/site/google-button";
import { useAuth } from "@/components/site/use-auth";
import { passwordHint } from "@/lib/account";
import { look, textLink } from "@/lib/look";

// Same rules as the API.
const schema = z.object({
  role: z.enum(["CUSTOMER", "FARMER"]),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().pipe(z.email("Enter a valid email")),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

const roles = [
  {
    value: "CUSTOMER",
    title: "Customer",
    text: "I want to buy produce",
    icon: User,
  },
  {
    value: "FARMER",
    title: "Farmer",
    text: "I want to sell produce",
    icon: Tractor,
  },
] as const;

export function RegisterForm({ role }: { role: "CUSTOMER" | "FARMER" }) {
  const signUp = useAuth("/auth/register");
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role },
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit((values) => signUp.mutate(values))}
      className="flex flex-col gap-4"
    >
      <fieldset className="min-w-0">
        <legend className="mb-1.5 font-semibold">I want to join as</legend>
        <div className="grid grid-cols-2 gap-3">
          {roles.map(({ value, title, text, icon: Icon }) => (
            <label
              key={value}
              className="flex cursor-pointer flex-wrap items-center gap-x-2.5 rounded-lg border-[1.5px] border-line p-3 has-checked:border-primary has-checked:bg-mint"
            >
              <input
                type="radio"
                value={value}
                className="size-4 shrink-0 accent-primary"
                {...register("role")}
              />
              <Icon className="size-5 shrink-0 max-sm:hidden" aria-hidden />
              <strong>{title}</strong>
              <span className="w-full text-xs text-muted-foreground">
                {text}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <AuthInput
        label="Full name"
        icon={User}
        autoComplete="name"
        placeholder="Your name"
        error={formState.errors.name?.message}
        {...register("name")}
      />
      <AuthInput
        label="Email"
        icon={Mail}
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={formState.errors.email?.message}
        {...register("email")}
      />
      <AuthInput
        label="Password"
        icon={Lock}
        type="password"
        autoComplete="new-password"
        placeholder="Choose a password"
        hint={passwordHint}
        error={formState.errors.password?.message}
        {...register("password")}
      />
      {signUp.error && (
        <p role="alert" className="text-sm text-destructive">
          {signUp.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={signUp.isPending}
        className={look.primary}
      >
        {signUp.isPending ? "Creating account…" : "Create account"}
      </button>
      {googleEnabled && (
        <>
          <Divider label="or" />
          <GoogleButton text="signup_with" />
        </>
      )}
      <p className="text-center text-muted-foreground">
        Already have an account?{" "}
        <AuthLink href="/login" className={textLink}>
          Log in
        </AuthLink>
      </p>
    </form>
  );
}
