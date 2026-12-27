/** Deletes a help-and-feedback message for good (owner only, checked by the database; the console asks first). */
import { connection } from "next/server";
import { admin, adminReady } from "@/lib/server/supabase-admin";
import { isOwner } from "@/lib/server/owner";
import { fail, json } from "@/lib/server/people";

export async function DELETE(req: Request) {
  await connection();
  if (!adminReady()) return fail(503, "The server key isn't set on this deployment.");
  if (!(await isOwner(req))) return fail(403, "Only Wisdawn's owner can do this.");
  const b = (await req.json().catch(() => ({}))) as { id?: unknown };
  const id = typeof b.id === "number" && Number.isInteger(b.id) ? b.id : null;
  if (id === null) return fail(400, "Choose a message.");
  const r = await admin(`feedback?id=eq.${id}`, { method: "DELETE" });
  return r.ok ? json({ ok: true }) : fail(502, "That message couldn't be deleted just now.");
}
