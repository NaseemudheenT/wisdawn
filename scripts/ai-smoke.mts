/**
 * Manual smoke test with REAL keys (spends a few tokens). Run on your own computer, never in CI:
 *
 *   GEMINI_API_KEY=… OPENROUTER_API_KEY=… npx tsx --tsconfig tsconfig.json scripts/ai-smoke.mts
 *
 * For each configured provider: a light key/model check (no tokens), a tiny streamed answer through that provider
 * alone, then one request through the normal fallback order. Prints outcomes and timings only, never keys.
 */
import { generateAI, PROVIDERS, runChecks, streamAI, type ProviderId } from "../src/lib/server/ai";

const checks = await runChecks();
let failed = 0;
for (const id of Object.keys(PROVIDERS) as ProviderId[]) {
  const p = PROVIDERS[id];
  if (!p.configured()) {
    console.log(`${p.label}: no key (skipped)`);
    continue;
  }
  const c = checks[id];
  console.log(`${p.label}: check ${c?.ok ? "ok" : `FAILED (${c?.detail})`}${c?.latencyMs ? ` in ${c.latencyMs} ms` : ""}; model ${p.model()}`);
  const t0 = Date.now();
  try {
    const out = await generateAI({ feature: "smoke", system: "Reply with the single word OK.", messages: [{ role: "user", content: "Say OK." }], maxTokens: 256, audience: "adult" }, id);
    console.log(`  answer: ${out.text ? "ok" : "EMPTY"} in ${Date.now() - t0} ms (${out.usage?.totalTokens ?? "?"} tokens)`);
    if (!out.text) failed++;
  } catch (e) {
    failed++;
    console.log(`  answer: FAILED (${(e as { kind?: string }).kind ?? "error"}) in ${Date.now() - t0} ms`);
  }
}
try {
  const s = await streamAI({ feature: "smoke", system: "Reply with the single word OK.", messages: [{ role: "user", content: "Say OK." }], maxTokens: 256, audience: "adult" });
  let n = 0;
  for await (const e of s.events) if (e.type === "text") n += e.text.length;
  console.log(`Fallback order: answered by ${s.provider} (${n} characters streamed)`);
} catch (e) {
  failed++;
  console.log(`Fallback order: FAILED (${(e as { kind?: string }).kind ?? "error"})`);
}
process.exit(failed ? 1 : 0);
