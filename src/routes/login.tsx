import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import {
  AuthCard,
  AuthField,
  AuthMessage,
  AuthSubmit,
  authInputClass,
  authLinkClass,
  PasswordInput,
} from "@/components/auth-form";
import { Input } from "@/components/ui/input";
import { authErrorMessage, fieldErrors, loginSchema } from "@/lib/auth";
import { useAuth } from "@/lib/auth-context";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — SHANA JEWELS" },
      { name: "description", content: "Log in to your SHANA JEWELS account." },
      { property: "og:title", content: "Login — SHANA JEWELS" },
      { property: "og:description", content: "Log in to your SHANA JEWELS account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Already signed in (or just arrived from the email confirmation link): go to the shop.
  useEffect(() => {
    if (ready && user) void navigate({ to: "/", replace: true });
  }, [ready, user, navigate]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setFormError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { error } = await getSupabase().auth.signInWithPassword(parsed.data);
      if (error) throw error;
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard eyebrow="Welcome Back" title="Login">
      <form noValidate onSubmit={(e) => void onSubmit(e)} className="space-y-5">
        <AuthField label="Email" id="email" error={errors["email"]}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            maxLength={255}
            required
            value={email}
            aria-invalid={errors["email"] !== undefined}
            onChange={(e) => setEmail(e.target.value)}
            className={authInputClass}
          />
        </AuthField>
        <AuthField label="Password" id="password" error={errors["password"]}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            required
            value={password}
            aria-invalid={errors["password"] !== undefined}
            onChange={(e) => setPassword(e.target.value)}
          />
        </AuthField>
        <div className="text-right text-sm">
          <Link to="/forgot-password" className={authLinkClass}>
            Forgot password?
          </Link>
        </div>
        {formError !== null && <AuthMessage tone="error">{formError}</AuthMessage>}
        <AuthSubmit busy={busy} label="Login" busyLabel="Logging in…" />
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to SHANA JEWELS?{" "}
        <Link to="/register" className={authLinkClass}>
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
