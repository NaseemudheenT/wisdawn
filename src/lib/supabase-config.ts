/**
 * Where the Wisdawn cloud lives (the owner's Supabase project).
 *
 * The URL and the publishable key are public by design: Supabase builds them into every browser that uses the
 * project, and the row-level rules in supabase/migrations decide what each signed-in person may read or write.
 * Environment variables win when set (Vercel → Settings → Environment Variables), so the project can move without
 * a code change. The secret service key is never used here.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://kayxcpcnsrpvswpbuybg.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_bkcSQ5NHqoNsZTAmtVspAg__K6jV6eU";
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
