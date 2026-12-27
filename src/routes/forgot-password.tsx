import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import {
  AuthCard,
  AuthField,
  AuthMessage,
  AuthSubmit,
  authInputClass,
  authLinkClass,
} from "@/components/auth-form";
import { Input } from "@/components/ui/input";
import { authErrorMessage, fieldErrors, forgotPasswordSchema } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot Password — SHANA JEWELS" },
      { name: "description", content: "Reset the password of your SHANA JEWELS account." },
      { property: "og:title", content: "Forgot Password — SHANA JEWELS" },
      { property: "og:description", content: "Reset the password of your SHANA JEWELS account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setFormError(null);
    setSent(false);
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { error } = await getSupabase().auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard
      eyebrow="Account Help"
      title="Forgot Password"
      intro="Enter the email you registered with and we'll send you a link to set a new password."
    >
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
        {formError !== null && <AuthMessage tone="error">{formError}</AuthMessage>}
        {sent && (
          <AuthMessage tone="success">
            If an account exists for that email, a password reset link is on its way. Please check
            your inbox.
          </AuthMessage>
        )}
        <AuthSubmit busy={busy} label="Send Reset Link" busyLabel="Sending…" />
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link to="/login" className={authLinkClass}>
          Back to login
        </Link>
      </p>
    </AuthCard>
  );
}
