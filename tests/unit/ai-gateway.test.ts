import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AIError, aiReady, providerReport, streamAI, toWisTextStream, toPlainTextStream, type AIRequest } from "@/lib/server/ai";
import { sseData } from "@/lib/server/ai/stream";
import { thinkFilter } from "@/lib/server/ai/providers/shared";
import { audienceOf } from "@/lib/server/ai/audience";

/** Every provider API is mocked here: no real request, no real credit. */
const enc = new TextEncoder();
const KEYS = { GEMINI_API_KEY: "test-gemini-secret-123", GROQ_API_KEY: "test-groq-secret-456", OPENROUTER_API_KEY: "test-openrouter-secret-789", ANTHROPIC_API_KEY: "test-anthropic-secret-000" };
const ENV_NAMES = [...Object.keys(KEYS), "AI_PRIMARY_PROVIDER", "AI_FALLBACK_ENABLED", "AI_REQUEST_TIMEOUT_MS", "AI_MAX_OUTPUT_TOKENS", "AI_MAX_ATTEMPTS", "AI_DISABLED_PROVIDERS", "GEMINI_MODEL", "GROQ_MODEL", "OPENROUTER_MODEL", "GEMINI_BILLING", "GEMINI_SEARCH"];

function stream(chunks: string[], delayMs = 0) {
  return new ReadableStream<Uint8Array>({
    async start(c) {
      for (const ch of chunks) {
        if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
        c.enqueue(enc.encode(ch));
      }
      c.close();
    },
  });
}
const sse = (chunks: string[]) => new Response(stream(chunks), { status: 200, headers: { "content-type": "text/event-stream" } });
const fail = (status: number, body = "{}", headers: Record<string, string> = {}) => new Response(body, { status, headers });
const g = (text: string) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\n\n`;
const gEnd = `data: ${JSON.stringify({ candidates: [{ content: { parts: [] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 7, candidatesTokenCount: 3, totalTokenCount: 10 } })}\n\n`;
const oa = (text: string) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`;
const oaEnd = `data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }], usage: { prompt_tokens: 5, completion_tokens: 2, total_tokens: 7 } })}\n\ndata: [DONE]\n\n`;
const an = (ev: object) => `event: x\ndata: ${JSON.stringify(ev)}\n\n`;

type Handler = (url: string, init: RequestInit) => Response | Promise<Response>;
let handlers: Partial<Record<"gemini" | "groq" | "openrouter" | "anthropic" | "wiki", Handler>> = {};
const calls: { provider: string; url: string; body: string }[] = [];
function which(url: string) {
  if (url.includes("generativelanguage.googleapis.com")) return "gemini";
  if (url.includes("api.groq.com")) return "groq";
  if (url.includes("openrouter.ai")) return "openrouter";
  if (url.includes("api.anthropic.com")) return "anthropic";
  if (url.includes("wikipedia.org")) return "wiki";
  return "other";
}

beforeEach(() => {
  for (const n of ENV_NAMES) delete process.env[n];
  Object.assign(process.env, KEYS, { AI_MAX_ATTEMPTS: "1" });
  handlers = {};
  calls.length = 0;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input instanceof Request ? input.url : input);
    const p = which(url);
    calls.push({ provider: p, url, body: typeof init.body === "string" ? init.body : "" });
    const h = handlers[p as keyof typeof handlers];
    if (!h) return Promise.resolve(fail(p === "wiki" ? 404 : 500, "{}"));
    return Promise.resolve().then(() => h(url, init));
  });
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  for (const n of ENV_NAMES) delete process.env[n];
});

const req = (over: Partial<AIRequest> = {}): AIRequest => ({ feature: "test", system: "You are Wis.", messages: [{ role: "user", content: "Hi" }], audience: "adult", ...over });
async function text(r: Awaited<ReturnType<typeof streamAI>>) {
  let out = "";
  for await (const e of r.events) if (e.type === "text") out += e.text;
  return out;
}
async function read(s: ReadableStream<Uint8Array>) {
  return new Response(s).text();
}
const tried = () => calls.filter((c) => c.provider !== "wiki" && c.provider !== "other").map((c) => c.provider);

describe("AI gateway routing", () => {
  it("1. uses Gemini when it succeeds", async () => {
    handlers.gemini = () => sse([g("Hello "), g("there"), gEnd]);
    const r = await streamAI(req());
    const events = [];
    for await (const e of r.events) events.push(e);
    expect(r.provider).toBe("gemini");
    expect(events.filter((e) => e.type === "text").map((e) => (e as { text: string }).text).join("")).toBe("Hello there");
    expect(events.find((e) => e.type === "usage")).toEqual({ type: "usage", usage: { inputTokens: 7, outputTokens: 3, totalTokens: 10 } });
    expect(tried()).toEqual(["gemini"]);
  });

  it("2. falls back from a failing Gemini to Groq", async () => {
    handlers.gemini = () => fail(500);
    handlers.groq = () => sse([oa("From Groq"), oaEnd]);
    const r = await streamAI(req());
    expect(r.provider).toBe("groq");
    expect(await text(r)).toBe("From Groq");
    expect(tried()).toEqual(["gemini", "groq"]);
  });

  it("3. falls back from Gemini and Groq to OpenRouter", async () => {
    handlers.gemini = () => fail(503);
    handlers.groq = () => fail(500);
    handlers.openrouter = () => sse([": OPENROUTER PROCESSING\n\n", oa("From OpenRouter"), oaEnd]);
    const r = await streamAI(req());
    expect(r.provider).toBe("openrouter");
    expect(await text(r)).toBe("From OpenRouter");
    expect(tried()).toEqual(["gemini", "groq", "openrouter"]);
  });

  it("4. reports a safe error when every provider fails", async () => {
    handlers.gemini = () => fail(500);
    handlers.groq = () => fail(502);
    handlers.openrouter = () => fail(503);
    handlers.anthropic = () => fail(500);
    await expect(streamAI(req())).rejects.toMatchObject({ kind: "server" });
    expect(tried()).toEqual(["gemini", "groq", "openrouter", "anthropic"]);
  });

  it("5. with no keys at all: not ready, and a clear config error", async () => {
    for (const k of Object.keys(KEYS)) delete process.env[k];
    expect(aiReady()).toBe(false);
    await expect(streamAI(req())).rejects.toMatchObject({ kind: "config" });
    expect(calls).toHaveLength(0);
  });

  it("6. skips a provider with no key", async () => {
    delete process.env.GROQ_API_KEY;
    handlers.gemini = () => fail(500);
    handlers.openrouter = () => sse([oa("OK"), oaEnd]);
    const r = await streamAI(req());
    expect(r.provider).toBe("openrouter");
    expect(tried()).toEqual(["gemini", "openrouter"]);
  });

  it("7. handles invalid or restrictive configuration", async () => {
    process.env.AI_PRIMARY_PROVIDER = "not-a-provider";
    expect(providerReport().primaryInvalid).toBe(true);
    expect(providerReport().primary).toBe("gemini");
    process.env.AI_PRIMARY_PROVIDER = "openrouter";
    process.env.AI_DISABLED_PROVIDERS = "gemini, groq";
    handlers.openrouter = () => fail(500);
    handlers.anthropic = () => sse([an({ type: "content_block_delta", delta: { type: "text_delta", text: "From Anthropic" } })]);
    const r = await streamAI(req());
    expect(r.provider).toBe("anthropic");
    expect(tried()).toEqual(["openrouter", "anthropic"]);
    calls.length = 0;
    process.env.AI_FALLBACK_ENABLED = "false";
    await expect(streamAI(req())).rejects.toBeInstanceOf(AIError);
    expect(tried()).toEqual(["openrouter"]);
  });

  it("8. does not retry an authentication failure", async () => {
    process.env.AI_MAX_ATTEMPTS = "3";
    handlers.gemini = () => fail(401, '{"error":{"message":"API key not valid"}}');
    handlers.groq = () => sse([oa("ok"), oaEnd]);
    const r = await streamAI(req());
    expect(r.provider).toBe("groq");
    expect(tried().filter((p) => p === "gemini")).toHaveLength(1);
    expect(providerReport().providers.find((p) => p.id === "gemini")?.last?.kind).toBe("auth");
  });

  it("9. retries a short rate limit once, and moves on from a long one", async () => {
    process.env.AI_MAX_ATTEMPTS = "2";
    let n = 0;
    handlers.gemini = () => (n++ === 0 ? fail(429, "{}", { "retry-after": "0" }) : sse([g("after retry"), gEnd]));
    const r = await streamAI(req());
    expect(r.provider).toBe("gemini");
    expect(await text(r)).toBe("after retry");
    calls.length = 0;
    handlers.gemini = () => fail(429, "{}", { "retry-after": "60" });
    handlers.groq = () => sse([oa("groq"), oaEnd]);
    const r2 = await streamAI(req());
    expect(r2.provider).toBe("groq");
    expect(tried()).toEqual(["gemini", "groq"]);
  });

  it("10. treats a provider that never answers as a timeout and moves on", async () => {
    handlers.gemini = (_u, init) => new Promise<Response>((_, reject) => init.signal?.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }))));
    handlers.groq = () => sse([oa("fast"), oaEnd]);
    const r = await streamAI(req({ timeoutMs: 40 }));
    expect(r.provider).toBe("groq");
    expect(providerReport().providers.find((p) => p.id === "gemini")?.last?.kind).toBe("timeout");
  });

  it("11. stops at once when the person cancels", async () => {
    const ac = new AbortController();
    ac.abort();
    await expect(streamAI(req({ signal: ac.signal }))).rejects.toMatchObject({ kind: "aborted" });
    expect(calls).toHaveLength(0);
    const ac2 = new AbortController();
    handlers.gemini = (_u, init) =>
      new Promise<Response>((_, reject) => {
        init.signal?.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
        setTimeout(() => ac2.abort(), 10);
      });
    await expect(streamAI(req({ signal: ac2.signal }))).rejects.toMatchObject({ kind: "aborted" });
    expect(tried()).toEqual(["gemini"]); // no fallback after a cancel
  });

  it("15. never restarts on another provider after the first word", async () => {
    handlers.gemini = () => sse([g("Part one "), "data: {\"error\":{\"code\":500,\"message\":\"boom\"}}\n\n"]);
    handlers.groq = () => sse([oa("should not be used"), oaEnd]);
    const r = await streamAI(req());
    const out = await read(toWisTextStream(r.events));
    expect(out).toBe("Part one ");
    expect(tried()).toEqual(["gemini"]);
  });

  it("keeps Gemini for adults only and leaves personal context out of free tiers", async () => {
    handlers.gemini = () => sse([g("hi"), gEnd]);
    handlers.groq = () => sse([oa("hi"), oaEnd]);
    const minor = await streamAI(req({ audience: "minor", personal: "The learner's name is Tameem." }));
    expect(minor.provider).toBe("groq");
    expect(tried()).toEqual(["groq"]);
    expect(calls[0].body).toContain("Tameem"); // Groq does not train on requests
    calls.length = 0;
    await text(await streamAI(req({ audience: "adult", personal: "The learner's name is Tameem." })));
    expect(calls[0].provider).toBe("gemini");
    expect(calls[0].body).not.toContain("Tameem"); // Gemini free tier: no personal context
    expect(audienceOf({ ageGroup: "13–17" })).toBe("minor");
    expect(audienceOf({ ageGroup: "25–34" })).toBe("adult");
    expect(audienceOf({ about: { age: 17 } })).toBe("minor");
    expect(audienceOf({})).toBe("unknown");
  });

  it("tells providers without search that live search is unavailable", async () => {
    process.env.GEMINI_SEARCH = "off";
    handlers.gemini = () => sse([g("hi"), gEnd]);
    await text(await streamAI(req({ search: true, searchInstructions: "USE-WEB-SEARCH" })));
    expect(calls[0].body).toContain("Live web search is not available");
    expect(calls[0].body).not.toContain("USE-WEB-SEARCH");
    expect(calls[0].body).not.toContain("google_search");
  });
});

describe("Gemini web search", () => {
  it("grounds in Google Search and passes Google's suggestions on with the sources", async () => {
    const grounded = `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: "India won." }] }, groundingMetadata: { searchEntryPoint: { renderedContent: "<div class=chip>cricket score</div>" }, groundingChunks: [{ web: { uri: "https://news.example/a", title: "News A" } }] } }] })}\n\n`;
    handlers.gemini = () => sse([grounded, gEnd]);
    const r = await streamAI(req({ search: true, searchInstructions: "USE-SEARCH" }));
    expect(calls[0].body).toContain("google_search");
    expect(calls[0].body).toContain("USE-SEARCH");
    const out = await read(toWisTextStream(r.events));
    const b64 = Buffer.from("<div class=chip>cricket score</div>").toString("base64");
    expect(out).toBe(`India won.\u001eSEARCH\u001eSUGGEST${b64}\u001eSOURCES[{"url":"https://news.example/a","title":"News A"}]`);
  });
  it("answers without search when search isn't available for the key", async () => {
    let n = 0;
    handlers.gemini = (_u, init) => (n++ === 0 ? fail(429) : (expect(String(init.body)).not.toContain("google_search"), sse([g("plain answer"), gEnd])));
    const r = await streamAI(req({ search: true }));
    expect(r.provider).toBe("gemini");
    expect(await text(r)).toBe("plain answer");
  });
});

describe("streams", () => {
  it("12. parses events split across chunks, CRLF and comments", async () => {
    const body = stream(['data: {"a"', ":1}\r\n\r\n: keep-alive\n\n", "data: [DONE]\n\n"]);
    const out: string[] = [];
    for await (const d of sseData(body)) out.push(d);
    expect(out).toEqual(['{"a":1}', "[DONE]"]);
    const f = thinkFilter();
    expect(f("Hello <thi") + f("nk>secret plan</th") + f("ink> world")).toBe("Hello  world");
  });

  it("13. completes with usage and a done event", async () => {
    handlers.openrouter = () => sse([oa("A"), oa("B"), oaEnd]);
    process.env.AI_PRIMARY_PROVIDER = "openrouter";
    const r = await streamAI(req());
    const types = [];
    for await (const e of r.events) types.push(e.type);
    expect(types).toEqual(["text", "text", "usage", "done"]);
  });

  it("14. ends the answer cleanly when a stream breaks after text", async () => {
    process.env.AI_PRIMARY_PROVIDER = "openrouter";
    handlers.openrouter = () => sse([oa("Half an "), 'data: {"error":{"code":502,"message":"upstream"}}\n\n']);
    const r = await streamAI(req());
    expect(await read(toPlainTextStream(r.events))).toBe("Half an ");
  });

  it("16 + 17. keeps the SEARCH and SOURCES markers exactly", async () => {
    process.env.AI_PRIMARY_PROVIDER = "anthropic";
    handlers.anthropic = () =>
      sse([
        an({ type: "content_block_start", content_block: { type: "server_tool_use" } }),
        an({ type: "content_block_start", content_block: { type: "web_search_tool_result", content: [{ url: "https://example.org/a", title: "Example A" }] } }),
        an({ type: "content_block_delta", delta: { type: "text_delta", text: "Answer" } }),
      ]);
    const r = await streamAI(req({ search: true }));
    const out = await read(toWisTextStream(r.events));
    expect(out).toBe('\u001eSEARCHAnswer\u001eSOURCES[{"url":"https://example.org/a","title":"Example A"}]');
  });
});

describe("routes", () => {
  it("18. tutor route streams plain text and keeps its 503 fallback", async () => {
    const { POST } = await import("@/app/api/tutor/route");
    handlers.gemini = () => sse([g("never")]);
    handlers.groq = () => sse([oa("Use "), oa("'an' here."), oaEnd]);
    const res = await POST(new Request("http://x/api/tutor", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "a apple?" }], learner: { ageGroup: "13–17", name: "Sam" } }) }));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("Use 'an' here.");
    expect(tried()).toEqual(["groq"]); // a teenager never reaches Gemini
    for (const k of Object.keys(KEYS)) delete process.env[k];
    const off = await POST(new Request("http://x/api/tutor", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }) }));
    expect(off.status).toBe(503);
  });

  it("19. assistant route keeps the Wis protocol, with a real Wikipedia source", async () => {
    const { POST } = await import("@/app/api/assistant/route");
    handlers.wiki = (url) =>
      url.includes("list=search")
        ? Response.json({ query: { search: [{ title: "Photosynthesis" }] } })
        : Response.json({ title: "Photosynthesis", extract: "Photosynthesis is how plants make food.", type: "standard", content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Photosynthesis" } } });
    handlers.gemini = () => sse([g("Plants make food from light."), gEnd]);
    const res = await POST(new Request("http://x/api/assistant", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "What is photosynthesis?" }], learner: { name: "Tameem", about: { age: 19 } } }) }));
    expect(res.status).toBe(200);
    const out = await res.text();
    expect(out).toBe('\u001eSEARCHPlants make food from light.\u001eSOURCES[{"url":"https://en.wikipedia.org/wiki/Photosynthesis","title":"Wikipedia: Photosynthesis"}]');
    const geminiBody = calls.find((c) => c.provider === "gemini")!.body;
    expect(geminiBody).toContain("Wisdawn was founded by Naseem");
    expect(geminiBody).toContain("Photosynthesis is how plants make food.");
    expect(geminiBody).not.toContain("Tameem");
    const bad = await POST(new Request("http://x/api/assistant", { method: "POST", body: "not json" }));
    expect(bad.status).toBe(400);
  });

  it("20. never returns or exposes a secret", async () => {
    const { POST } = await import("@/app/api/assistant/route");
    const leak = `{"error":{"message":"bad key ${KEYS.GEMINI_API_KEY} ${KEYS.OPENROUTER_API_KEY}"}}`;
    handlers.gemini = () => fail(500, leak);
    handlers.groq = () => fail(500, leak);
    handlers.openrouter = () => fail(500, leak);
    handlers.anthropic = () => fail(500, leak);
    const res = await POST(new Request("http://x/api/assistant", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hello there" }], learner: { about: { age: 30 } } }) }));
    expect(res.status).toBe(503);
    const out = await res.text();
    for (const v of Object.values(KEYS)) expect(out).not.toContain(v);
    expect(JSON.stringify(providerReport())).not.toMatch(/secret/);
    // No client component may import server-only code (where the keys are read).
    const files: string[] = [];
    const walk = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(tsx?|jsx?)$/.test(f)) files.push(p);
      }
    };
    walk(join(process.cwd(), "src"));
    const offenders = files.filter((f) => {
      const s = readFileSync(f, "utf8");
      return /^["']use client["']/.test(s.trimStart()) && /from ["']@\/lib\/server/.test(s);
    });
    expect(offenders).toEqual([]);
  });
});
