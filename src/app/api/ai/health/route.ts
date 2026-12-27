/**
 * Owner-only AI diagnostics: which providers have a key (yes or no, never the key), whether each is switched on,
 * its model, the last outcome this server instance saw, the latest provider that answered, and light checks that use
 * no generation tokens. ?generate=1 also runs a tiny test answer on each configured provider, to prove generation.
 * The owner is confirmed by the database from the caller's own sign-in token (is_app_owner).
 */
import { connection } from "next/server";
import { AIError, generateAI, providerReport, runChecks, PROVIDERS, type ProviderId } from "@/lib/server/ai";
import { isOwner } from "@/lib/server/owner";
import { rateLimit, tooMany } from "@/lib/server/rate-limit";
import { guardStats } from "@/lib/server/rate-limit";

export async function GET(req: Request) {
  await connection();
  const noStore = { "cache-control": "no-store" };
  if (!(await isOwner(req))) return Response.json({ error: "Owner only." }, { status: 403, headers: noStore });
  const limited = rateLimit(req, "ai-health", 6);
  if (!limited.ok) return tooMany(limited.retryAfter);
  const checks = await runChecks();
  let generation: Partial<Record<ProviderId, { ok: boolean; ms: number; model: string; kind?: string }>> | undefined;
  if (new URL(req.url).searchParams.get("generate") === "1") {
    generation = {};
    for (const id of Object.keys(PROVIDERS) as ProviderId[]) {
      const p = PROVIDERS[id];
      if (!p.configured()) continue;
      const t0 = Date.now();
      try {
        const out = await generateAI({ feature: "owner-test", system: "Reply with the single word OK.", messages: [{ role: "user", content: "Say OK." }], maxTokens: 256, audience: "adult", timeoutMs: 20000 }, id);
        generation[id] = { ok: Boolean(out.text), ms: Date.now() - t0, model: out.model };
      } catch (e) {
        generation[id] = { ok: false, ms: Date.now() - t0, model: p.model(), kind: e instanceof AIError ? e.kind : "server" };
      }
    }
  }
  return Response.json({ ...providerReport(), checks, generation, guard: guardStats() }, { headers: noStore });
}
