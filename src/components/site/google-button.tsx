"use client";

import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { toast } from "sonner";
import { useAuth } from "./use-auth";

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export const googleEnabled = Boolean(clientId);

export function GoogleButton({
  text,
}: {
  text: "continue_with" | "signup_with";
}) {
  const google = useAuth("/auth/google");
  if (!clientId) return null;

  return (
    <div className="flex flex-col items-center gap-2">
      <GoogleOAuthProvider clientId={clientId}>
        <GoogleLogin
          text={text}
          width="320"
          onSuccess={({ credential }) => google.mutate({ credential })}
          onError={() => toast.error("Google login failed")}
        />
      </GoogleOAuthProvider>
      {google.error && (
        <p role="alert" className="text-sm text-destructive">
          {google.error.message}
        </p>
      )}
    </div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
