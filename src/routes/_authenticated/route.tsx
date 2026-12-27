import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { getSupabase } from "@/lib/supabase";

// Pages in this folder need a signed-in visitor. The session lives in the browser,
// so the check runs there only (ssr: false) and asks Supabase to confirm the user.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await getSupabase().auth.getUser();
    if (!data.user) throw redirect({ to: "/login" });
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return <Outlet />;
}
