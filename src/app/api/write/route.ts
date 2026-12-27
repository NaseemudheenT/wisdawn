/**
 * Writing Tools on the server: proofread, rewrite, make friendly, professional or concise, summarise, key points,
 * list or table, done by the Wisdawn AI service. 503 when the AI service isn't set up; the app then uses its
 * built-in tools. The text is not stored.
 */
import { askAI } from "@/lib/server/ai";
import { guardAI } from "@/lib/server/rate-limit";

const TOOLS: Record<string, string> = {
  proofread: "Proofread the text: fix spelling, grammar and punctuation only. Keep the writer's words, meaning and tone.",
  rewrite: "Rewrite the text so it reads more clearly and naturally, keeping its meaning and roughly its length.",
  friendly: "Rewrite the text in a warm, friendly tone, keeping its meaning.",
  professional: "Rewrite the text in a clear, polite, professional tone, keeping its meaning.",
  concise: "Make the text shorter and tighter without losing any important point.",
  summary: "Summarise the text in two to four sentences.",
  keypoints: "List the key points of the text as short bullet lines starting with '• '.",
  list: "Turn the text into a clear bulleted list, one item per line starting with '• '.",
  table: "Turn the text into a table in Markdown (a header row, a separator row, then rows). Only the table.",
};

export async function POST(req: Request) {
  const blocked = guardAI(req, "writing", { perMinute: 20, perDay: 200, maxBytes: 64_000 });
  if (blocked) return blocked;
  let body: { tool?: string; text?: string; instruction?: string };
  try {
    body = (await req.json()) as { tool?: string; text?: string; instruction?: string };
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  // "Describe your change": the writer's own instruction, kept short and treated as a request about this text only.
  const asked = (body.instruction ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  const how = body.tool === "custom" ? (asked ? `Change the text as the writer asks: "${asked}". Keep everything else about it.` : "") : TOOLS[body.tool ?? ""];
  const text = (body.text ?? "").slice(0, 12000);
  if (!how || !text.trim()) return Response.json({ error: "bad request" }, { status: 400 });
  const out = await askAI({
    system: `You are Wisdawn's Writing Tools. ${how} Write in the same language as the text. Reply with the result only: no introduction, no notes, no quotation marks around it.`,
    content: text,
    maxTokens: 2000,
    feature: "writing",
    signal: req.signal,
  });
  if (out === null) return Response.json({ error: "AI service not set up" }, { status: 503 });
  return Response.json({ text: out });
}
