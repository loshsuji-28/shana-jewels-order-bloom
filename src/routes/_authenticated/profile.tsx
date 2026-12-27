import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";

import { AuthCard, AuthMessage } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { displayName, profileQuery } from "@/lib/auth";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — SHANA JEWELS" },
      { name: "description", content: "Your SHANA JEWELS account details." },
      { property: "og:title", content: "My Profile — SHANA JEWELS" },
      { property: "og:description", content: "Your SHANA JEWELS account details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function ProfilePage() {
  const { user, signOut } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const { data: profile, isPending, isError } = useQuery({
    ...profileQuery(user?.id ?? ""),
    enabled: user !== null,
  });

  if (!user || isPending) {
    return (
      <AuthCard eyebrow="Your Account" title="My Profile">
        <div role="status" aria-label="Loading profile" className="h-40 animate-pulse bg-muted" />
      </AuthCard>
    );
  }

  const rows: [string, string][] = [
    ["Full name", displayName(user, profile)],
    ["Email", profile?.email ?? user.email ?? "—"],
    ["Phone", profile?.phone ?? "—"],
    ["Member since", formatDate(profile?.created_at ?? user.created_at)],
  ];

  return (
    <AuthCard eyebrow="Your Account" title="My Profile">
      {(isError || profile === null) && (
        <div className="mb-6">
          <AuthMessage tone="error">
            We couldn't load your saved profile, so these details come from your login.
          </AuthMessage>
        </div>
      )}
      <dl className="divide-y divide-border">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-4 first:pt-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words text-sm">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]"
        >
          <Link to="/">Continue Shopping</Link>
        </Button>
        <Button
          disabled={leaving}
          className="h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]"
          onClick={() => {
            setLeaving(true);
            void signOut().finally(() => setLeaving(false));
          }}
        >
          {leaving && <Loader2 className="animate-spin" />}
          Logout
        </Button>
      </div>
    </AuthCard>
  );
}
