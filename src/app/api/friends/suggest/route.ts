/** People you might know: real Wisdawn learners only (lib/server/people.ts suggestionsFor). */
import { connection } from "next/server";
import { fail, json, signedIn, suggestionsFor } from "@/lib/server/people";

export async function GET(req: Request) {
  await connection();
  const u = await signedIn(req);
  if (u instanceof Response) return u;
  try {
    return json({ ok: true, people: await suggestionsFor(u.id) });
  } catch {
    return fail(502, "Suggestions couldn't load just now.");
  }
}
