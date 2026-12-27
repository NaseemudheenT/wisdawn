/**
 * "I'm here": a signed-in Wisdawn app says so every few minutes, so the owner's console can show who is using
 * Wisdawn right now and where in the world (the country, and the city for adults, that the connection comes from,
 * as Vercel reports it), and on what kind of device. Kept on the account itself (its app metadata), never shown
 * to other learners. Explained on the privacy page.
 */
import { connection } from "next/server";
import { SUPABASE_URL } from "@/lib/supabase-config";
import { adminHeaders } from "@/lib/server/supabase-admin";
import { deviceOf, json, profileOf, signedIn } from "@/lib/server/people";

export async function POST(req: Request) {
  await connection();
  const u = await signedIn(req);
  if (u instanceof Response) return u;
  const h = req.headers;
  const country = h.get("x-vercel-ip-country") ?? null;
  let city: string | null = null;
  try {
    city = h.get("x-vercel-ip-city") ? decodeURIComponent(h.get("x-vercel-ip-city")!) : null;
  } catch {}
  const p = await profileOf(u.id, "age_band").catch(() => null);
  const meta = {
    wd_seen: new Date().toISOString(),
    wd_country: country,
    // A city is recorded only for adults; for young learners, only the country.
    wd_city: p?.age_band === "adult" ? city : null,
    wd_device: deviceOf(h.get("user-agent") ?? ""),
  };
  await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${u.id}`, { method: "PUT", headers: { ...adminHeaders(), "content-type": "application/json" }, body: JSON.stringify({ app_metadata: meta }), cache: "no-store" }).catch(() => null);
  return json({ ok: true });
}
