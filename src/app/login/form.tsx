"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { AuthInput } from "@/components/site/auth-input";
import { AuthLink } from "@/components/site/auth-link";
import {
  Divider,
  GoogleButton,
  googleEnabled,
} from "@/components/site/google-button";
import { useAuth } from "@/components/site/use-auth";
import { look, textLink } from "@/lib/look";

const schema = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Enter your password"),
});

export function LoginForm() {
  const login = useAuth("/auth/login");
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
  });
  const { email, password } = formState.errors;

  return (
    <div className="flex flex-col gap-4">
      <form
        method="post"
        noValidate
        onSubmit={handleSubmit((values) => login.mutate(values))}
        className="flex flex-col gap-4"
      >
        <AuthInput
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={email?.message}
          {...register("email")}
        />
        <div className="flex flex-col">
          <AuthInput
            label="Password"
            icon={Lock}
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={password?.message}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => toast.info("Password reset is not available yet")}
            className={`${textLink} self-end`}
          >
            Forgot password?
          </button>
        </div>
        {login.error && (
          <p role="alert" className="text-sm text-destructive">
            {login.error.message}
          </p>
        )}
        <button
          type="submit"
          disabled={login.isPending}
          className={look.primary}
        >
          {login.isPending ? "Logging in…" : "Log in"}
        </button>
      </form>

      {googleEnabled && (
        <>
          <Divider label="or" />
          <GoogleButton text="continue_with" />
        </>
      )}

      <p className="text-center text-muted-foreground">
        New to FarmCart?{" "}
        <AuthLink href="/register" className={textLink}>
          Create an account
        </AuthLink>
      </p>
    </div>
  );
}
