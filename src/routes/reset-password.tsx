import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";

import {
  AuthCard,
  AuthField,
  AuthMessage,
  AuthSubmit,
  authLinkClass,
  PasswordInput,
} from "@/components/auth-form";
import { authErrorMessage, fieldErrors, MIN_PASSWORD_LENGTH, resetPasswordSchema } from "@/lib/auth";
import { useAuth } from "@/lib/auth-context";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set New Password — SHANA JEWELS" },
      { name: "description", content: "Choose a new password for your SHANA JEWELS account." },
      { property: "og:title", content: "Set New Password — SHANA JEWELS" },
      { property: "og:description", content: "Choose a new password for your SHANA JEWELS account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  // The reset link signs the visitor in with a short recovery session.
  const { user, ready } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setFormError(null);
    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { error } = await getSupabase().auth.updateUser({ password: parsed.data.password });
      if (error) throw error;
      setDone(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <AuthCard eyebrow="All Set" title="Password Updated">
        <div role="status" className="flex flex-col items-center text-center">
          <CheckCircle2 className="size-10 text-gold-deep" strokeWidth={1} aria-hidden />
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Your new password is saved and you are logged in.
          </p>
          <Link to="/" className={`mt-6 text-sm ${authLinkClass}`}>
            Continue shopping
          </Link>
        </div>
      </AuthCard>
    );
  }

  if (!ready) {
    return (
      <AuthCard eyebrow="Account Help" title="Set New Password">
        <div role="status" aria-label="Checking your reset link" className="h-32 animate-pulse bg-muted" />
      </AuthCard>
    );
  }

  if (!user) {
    return (
      <AuthCard eyebrow="Account Help" title="Set New Password">
        <div className="space-y-5 text-center">
          <AuthMessage tone="error">
            This password reset link is invalid or has expired.
          </AuthMessage>
          <Link to="/forgot-password" className={`inline-block text-sm ${authLinkClass}`}>
            Request a new link
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard eyebrow="Account Help" title="Set New Password">
      <form noValidate onSubmit={(e) => void onSubmit(e)} className="space-y-5">
        <AuthField label="New password" id="password" error={errors["password"]}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            maxLength={72}
            required
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            value={password}
            aria-invalid={errors["password"] !== undefined}
            onChange={(e) => setPassword(e.target.value)}
          />
        </AuthField>
        <AuthField label="Confirm new password" id="confirmPassword" error={errors["confirmPassword"]}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            maxLength={72}
            required
            value={confirmPassword}
            aria-invalid={errors["confirmPassword"] !== undefined}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </AuthField>
        {formError !== null && <AuthMessage tone="error">{formError}</AuthMessage>}
        <AuthSubmit busy={busy} label="Save New Password" busyLabel="Saving…" />
      </form>
    </AuthCard>
  );
}
