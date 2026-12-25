import { connection } from "next/server";
import { admin, adminReady, userFrom } from "@/lib/server/supabase-admin";

/**
 * Help and feedback: stores a message for the Wisdawn owner (read in the owner console). No email is needed or
 * collected. The signed-in account is attached only when the request carries its sign-in token.
 */
const KINDS = new Set(["feedback", "problem", "privacy", "safety", "idea"]);
const recent = new Map<string, number[]>();

function limited(key: string) {
  const now = Date.now();
  const list = (recent.get(key) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  recent.set(key, list);
  return list.length > 5;
}

export async function POST(req: Request) {
  await connection();
  let body: { kind?: string; message?: string; page?: string; handle?: string; build?: string; website?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Something went wrong reading your message." }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // a hidden field only bots fill in
  const message = String(body.message ?? "").trim().slice(0, 2000);
  if (message.length < 3) return Response.json({ ok: false, error: "Write a few words first." }, { status: 400 });
  const kind = KINDS.has(String(body.kind)) ? String(body.kind) : "feedback";
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return Response.json({ ok: false, error: "That's a lot of messages at once. Try again in a few minutes." }, { status: 429 });
  if (!adminReady()) return Response.json({ ok: false, error: "Messages can't be delivered yet: Wisdawn's cloud isn't connected." }, { status: 503 });
  const user = await userFrom(req).catch(() => null);
  const handle = String(body.handle ?? "").replace(/[^a-z.]/g, "").slice(0, 40) || null;
  const r = await admin("feedback", {
    method: "POST",
    headers: { prefer: "return=minimal" },
    body: JSON.stringify({ kind, message, user_id: user?.id ?? null, handle, page: String(body.page ?? "").slice(0, 120) || null, build: String(body.build ?? "").slice(0, 12) || null }),
  }).catch(() => null);
  if (!r?.ok) return Response.json({ ok: false, error: "Messages can't be delivered yet: the database setup (RUN_ME.sql) hasn't been run." }, { status: 503 });
  return Response.json({ ok: true });
}
