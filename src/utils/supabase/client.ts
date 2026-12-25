import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

/** Supabase in the browser. The session lives in cookies, so the server can read it too. */
export const createClient = () =>
  createBrowserClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      // Supabase Auth passkeys are experimental and require an explicit client opt-in.
      experimental: { passkey: true },
    },
  });
