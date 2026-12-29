/**
 * Finding people on Wisdawn, done by Wisdawn's server for the signed-in account: by exact Wisdawn ID, by 10-digit
 * Wisdawn number, or (teens and adults) by name. Only people who chose to be findable, with a real name, in the
 * same age circle (young learners never find adults or the other way round), not suspended, and never yourself.
 */
import { connection } from "next/server";
import { fail, findPeopleFor, json, signedIn } from "@/lib/server/people";

export async function GET(req: Request) {
  await connection();
  const u = await signedIn(req);
  if (u instanceof Response) return u;
  const q = new URL(req.url).searchParams.get("q") ?? "";
  try {
    return json({ ok: true, people: await findPeopleFor(u.id, q) });
  } catch {
    return fail(502, "The Wisdawn cloud didn't answer just now. Try again in a moment.");
  }
}
