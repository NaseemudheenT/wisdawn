/** The owner's list of everyone on Wisdawn, and deleting an account (owner only, checked by the database). */
import { connection } from "next/server";
import { adminReady, userFrom } from "@/lib/server/supabase-admin";
import { isOwner } from "@/lib/server/owner";
import { deleteAccount, worldPeople } from "@/lib/server/owner-people";
import { fail, json } from "@/lib/server/people";

async function gate(req: Request) {
  if (!adminReady()) return fail(503, "The server key isn't set on this deployment.");
  if (!(await isOwner(req))) return fail(403, "Only Wisdawn's owner can see this.");
  return null;
}

export async function GET(req: Request) {
  await connection();
  const no = await gate(req);
  if (no) return no;
  try {
    return json({ ok: true, people: await worldPeople(), at: new Date().toISOString() });
  } catch {
    return fail(502, "The Wisdawn cloud didn't answer just now.");
  }
}

export async function DELETE(req: Request) {
  await connection();
  const no = await gate(req);
  if (no) return no;
  const b = (await req.json().catch(() => ({}))) as { id?: unknown };
  const id = typeof b.id === "string" && /^[0-9a-f-]{36}$/i.test(b.id) ? b.id : null;
  if (!id) return fail(400, "Choose an account.");
  const me = await userFrom(req);
  if (me?.id === id) return fail(400, "The owner's own account can't be deleted here.");
  const people = await worldPeople().catch(() => []);
  if (people.find((p) => p.id === id)?.owner) return fail(400, "An owner account can't be deleted here.");
  return (await deleteAccount(id)) ? json({ ok: true }) : fail(502, "That account couldn't be deleted just now.");
}
