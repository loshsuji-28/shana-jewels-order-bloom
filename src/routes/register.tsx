import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";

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
import { authErrorMessage, fieldErrors, MIN_PASSWORD_LENGTH, registerSchema } from "@/lib/auth";
import { useAuth } from "@/lib/auth-context";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create Account — SHANA JEWELS" },
      { name: "description", content: "Create your SHANA JEWELS account." },
      { property: "og:title", content: "Create Account — SHANA JEWELS" },
      { property: "og:description", content: "Create your SHANA JEWELS account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RegisterPage,
});

const EMPTY = { fullName: "", email: "", password: "", confirmPassword: "" };

function RegisterPage() {
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (ready && user) void navigate({ to: "/", replace: true });
  }, [ready, user, navigate]);

  const update = (field: keyof typeof EMPTY, value: string) =>
    setValues((v) => ({ ...v, [field]: value }));

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setFormError(null);
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { data, error } = await getSupabase().auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: { full_name: parsed.data.fullName },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (error) throw error;
      // Supabase answers an already-registered email with a user that has no identities.
      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        setFormError("An account with this email already exists. Please log in instead.");
        return;
      }
      // With email verification on there is no session until the link is opened.
      if (!data.session) {
        setSentTo(parsed.data.email);
        setValues(EMPTY);
      }
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (sentTo !== null) {
    return (
      <AuthCard eyebrow="Almost There" title="Verify Your Email">
        <div role="status" className="flex flex-col items-center text-center">
          <MailCheck className="size-10 text-gold-deep" strokeWidth={1} aria-hidden />
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            We've sent a confirmation link to{" "}
            <span className="break-all text-foreground">{sentTo}</span>. Open it to activate your
            account, then log in.
          </p>
          <Link to="/login" className={`mt-6 text-sm ${authLinkClass}`}>
            Go to login
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard eyebrow="Join Us" title="Create Account">
      <form noValidate onSubmit={(e) => void onSubmit(e)} className="space-y-5">
        <AuthField label="Full name" id="fullName" error={errors["fullName"]}>
          <Input
            id="fullName"
            autoComplete="name"
            maxLength={100}
            required
            value={values.fullName}
            aria-invalid={errors["fullName"] !== undefined}
            onChange={(e) => update("fullName", e.target.value)}
            className={authInputClass}
          />
        </AuthField>
        <AuthField label="Email" id="email" error={errors["email"]}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            maxLength={255}
            required
            value={values.email}
            aria-invalid={errors["email"] !== undefined}
            onChange={(e) => update("email", e.target.value)}
            className={authInputClass}
          />
        </AuthField>
        <AuthField label="Password" id="password" error={errors["password"]}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            maxLength={72}
            required
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            value={values.password}
            aria-invalid={errors["password"] !== undefined}
            onChange={(e) => update("password", e.target.value)}
          />
        </AuthField>
        <AuthField label="Confirm password" id="confirmPassword" error={errors["confirmPassword"]}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            maxLength={72}
            required
            value={values.confirmPassword}
            aria-invalid={errors["confirmPassword"] !== undefined}
            onChange={(e) => update("confirmPassword", e.target.value)}
          />
        </AuthField>
        {formError !== null && <AuthMessage tone="error">{formError}</AuthMessage>}
        <AuthSubmit busy={busy} label="Create Account" busyLabel="Creating account…" />
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className={authLinkClass}>
          Login
        </Link>
      </p>
    </AuthCard>
  );
}
