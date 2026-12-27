import { queryOptions } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { z } from "zod";

import { getSupabase } from "./supabase";

export const MIN_PASSWORD_LENGTH = 8;

const email = z
  .string()
  .trim()
  .min(1, "Please enter your email.")
  .max(255, "Email is too long.")
  .email("Please enter a valid email address.");

const newPassword = z
  .string()
  .min(1, "Please enter a password.")
  .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
  .max(72, "Password must be 72 characters or fewer.");

const passwordsMatch = (v: { password: string; confirmPassword: string }) =>
  v.password === v.confirmPassword;
const mismatch = { message: "Passwords do not match.", path: ["confirmPassword"] };

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password."),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, "Please enter your full name.").max(100, "Name is too long."),
    email,
    password: newPassword,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine(passwordsMatch, mismatch);

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine(passwordsMatch, mismatch);

/** First message per field, keyed by field name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && out[field] === undefined) out[field] = issue.message;
  }
  return out;
}

/** Turns Supabase Auth errors into wording a shopper understands. */
export function authErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : "";
  const m = raw.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed"))
    return "Please verify your email first — open the confirmation link we sent you.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "An account with this email already exists. Please log in instead.";
  if (m.includes("rate limit") || m.includes("security purposes"))
    return "Too many attempts. Please wait a little and try again.";
  if (m.includes("different from the old password"))
    return "Your new password must be different from your current one.";
  if (m.includes("failed to fetch") || m.includes("network"))
    return "We couldn't reach the server. Check your connection and try again.";
  return raw !== "" ? raw : "Something went wrong. Please try again.";
}

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  created_at: string | null;
};

const text = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v : null);

export const profileQuery = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    staleTime: 60 * 1000,
    retry: 1,
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await getSupabase()
        .from("profiles")
        .select("id, full_name, email, phone, created_at")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      return {
        id: String(data.id),
        full_name: text(data.full_name),
        email: text(data.email),
        phone: text(data.phone),
        created_at: text(data.created_at),
      };
    },
  });

/** Name to show for a signed-in user: saved profile, then sign-up name, then email. */
export function displayName(user: User, profile: Profile | null | undefined): string {
  return (
    profile?.full_name ??
    text(user.user_metadata["full_name"]) ??
    user.email?.split("@")[0] ??
    "Account"
  );
}
