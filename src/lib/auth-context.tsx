import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { getSupabase, isSupabaseConfigured } from "./supabase";

type AuthContextValue = {
  user: User | null;
  /** False until the saved session has been read in the browser. */
  ready: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  // The single auth listener for the whole app.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setReady(true);
      return;
    }
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "PASSWORD_RECOVERY") {
        // A recovery link that landed elsewhere still ends up on the reset form.
        void router.navigate({ to: "/reset-password" });
      }
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") void router.invalidate();
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries({ queryKey: ["profile"] });
    queryClient.removeQueries({ queryKey: ["profile"] });
    const { error } = await getSupabase().auth.signOut();
    // A session that is already gone on the server still has to be cleared here.
    if (error) await getSupabase().auth.signOut({ scope: "local" });
    await router.navigate({ to: "/login", replace: true });
  }, [queryClient, router]);

  const value = useMemo<AuthContextValue>(() => ({ user, ready, signOut }), [user, ready, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
