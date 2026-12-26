import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Public (browser-safe) details of the existing Supabase project. Never put a
// service-role or secret key here.
const SUPABASE_URL: string = import.meta.env["VITE_SUPABASE_URL"] ?? "https://djwcguluhdxornlmqevd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY: string = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "sb_publishable_wSnvMewU_yDDnf2X1wp5Uw_92tR-sPu";

export const isSupabaseConfigured = SUPABASE_URL !== "" && SUPABASE_PUBLISHABLE_KEY !== "";

let client: SupabaseClient | undefined;

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error("The jewellery catalogue is not connected yet.");
  }
  client ??= createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
