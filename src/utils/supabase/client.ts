import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

/**
 * Supabase's own address (*.supabase.co) is blocked by internet providers in some countries (India's Jio, Airtel
 * and ACT since February 2026), so a browser there can't reach it and every sign-in, passkey and save hangs. The
 * browser therefore talks to Wisdawn's own address: /sb/... is forwarded to the Supabase project by Wisdawn's
 * server (next.config.ts). Passkeys are unaffected: they belong to Wisdawn's site, not to the API's address.
 */
export const SUPABASE_PROXY_PATH = "/sb";

/** A Supabase URL as the browser should use it: through Wisdawn's own address. */
export function viaWisdawn(url: string) {
  if (typeof window === "undefined" || !url.startsWith(SUPABASE_URL)) return url;
  return `${window.location.origin}${SUPABASE_PROXY_PATH}${url.slice(SUPABASE_URL.length)}`;
}

const proxiedFetch: typeof fetch = (input, init) => {
  if (typeof window === "undefined") return fetch(input, init);
  if (typeof input === "string" || input instanceof URL) return fetch(viaWisdawn(String(input)), init);
  const next = viaWisdawn(input.url);
  return fetch(next === input.url ? input : new Request(next, input), init);
};

/** Supabase in the browser. The session lives in cookies, so the server can read it too. */
export const createClient = () =>
  createBrowserClient(SUPABASE_URL, SUPABASE_KEY, {
    global: { fetch: proxiedFetch },
    auth: {
      // Supabase Auth passkeys are experimental and require an explicit client opt-in.
      experimental: { passkey: true },
    },
  });
