/**
 * The Wisdawn tutor. Answers any question about English (and gently anything else) with a
 * large language model, streaming the reply as plain text. Needs ANTHROPIC_API_KEY in the
 * server's environment (Vercel → Project → Settings → Environment Variables); TUTOR_MODEL
 * can choose the model. Without a key it answers 503 and the app uses its built-in helper.
 */
type Turn = { role: "user" | "assistant"; content: string };
type Body = { messages: Turn[]; learner?: { name?: string; level?: string; ageGroup?: string; native?: string } };

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ error: "not-configured" }, { status: 503 });
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-14)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2500) }));
  if (!messages.length || messages[0].role !== "user") return Response.json({ error: "bad-request" }, { status: 400 });
  const l = body.learner ?? {};
  const young = l.ageGroup === "Under 13";
  const system = [
    "You are the Wisdawn tutor, a warm, clear and expert English teacher inside the Wisdawn learning app (British English).",
    `The learner${l.name ? ` is called ${l.name.slice(0, 40)}` : ""}${l.level ? `, studies at ${l.level} level` : ""}${l.native ? `, and speaks ${l.native.slice(0, 30)}` : ""}${l.ageGroup ? ` (age group ${l.ageGroup})` : ""}.`,
    "Answer exactly what they ask, simply and correctly, at their level. Prefer short paragraphs and a few examples over long lists.",
    "If their message has English mistakes, first show the corrected sentence and one short reason, then answer.",
    "You can help with grammar, vocabulary, pronunciation, writing, speaking practice, exams and work English; you may also answer general questions, explained in clear English.",
    "If asked to practise, ask one question at a time and wait for the answer.",
    young ? "The learner is a child: keep everything friendly, simple and age-appropriate, and never ask for personal details." : "",
    "Never claim to be human. Keep replies under 180 words unless they ask for more.",
  ]
    .filter(Boolean)
    .join(" ");
  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: process.env.TUTOR_MODEL || "claude-haiku-5-5", max_tokens: 900, system, messages, stream: true }),
  });
  if (!upstream.ok || !upstream.body) return Response.json({ error: "upstream", status: upstream.status }, { status: 502 });
  // Turn the event stream into plain text chunks for the browser.
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await reader.read();
      if (done) return controller.close();
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(line.slice(5)) as { type: string; delta?: { type: string; text?: string } };
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && ev.delta.text) controller.enqueue(encoder.encode(ev.delta.text));
        } catch {}
      }
    },
    cancel() {
      void reader.cancel();
    },
  });
  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
