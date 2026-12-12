import { createServerClient } from "@supabase/ssr";
import type { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

/** Supabase in server components, route handlers and server actions. */
export const createClient = (cookieStore: Awaited<ReturnType<typeof cookies>>) =>
  createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a server component: the proxy keeps sessions fresh instead.
        }
      },
    },
  });
