import type { Source, StreamEvent } from "./types";

/**
 * Reads a server-sent events body and yields each event's data (comment lines such as ": OPENROUTER PROCESSING" are
 * skipped). Handles events split across network chunks and "\r\n" line endings.
 */
export async function* sseData(body: ReadableStream<Uint8Array>, signal?: AbortSignal): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let data: string[] = [];
  const onAbort = () => void reader.cancel().catch(() => undefined);
  signal?.addEventListener("abort", onAbort, { once: true });
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let nl: number;
      while ((nl = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, nl).replace(/\r$/, "");
        buffer = buffer.slice(nl + 1);
        if (line === "") {
          if (data.length) yield data.join("\n");
          data = [];
        } else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
        // "event:", "id:", "retry:" and ": comments" carry nothing we need.
      }
    }
    buffer += decoder.decode();
    const last = buffer.replace(/\r$/, "");
    if (last.startsWith("data:")) data.push(last.slice(5).replace(/^ /, ""));
    if (data.length) yield data.join("\n");
  } finally {
    signal?.removeEventListener("abort", onAbort);
    reader.releaseLock?.();
  }
}

/** The markers the Wis chat already understands (src/components/wis/brain.ts). Kept exactly as before. */
export const SEARCH_MARK = "\u001eSEARCH";
export const SOURCES_MARK = "\u001eSOURCES";
/** Google's search suggestions (base64 HTML), just before SOURCES, only after a Google-grounded answer. */
export const SUGGEST_MARK = "\u001eSUGGEST";

/**
 * The browser-facing text stream: plain text, "\u001eSEARCH" when a real web search happens, and at the very end
 * "\u001eSOURCES" followed by JSON [{url,title}] when there were sources.
 */
export function toWisTextStream(events: AsyncIterable<StreamEvent>, extraSources: Source[] = [], onCancel?: () => void): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  const it = events[Symbol.asyncIterator]();
  const sources = new Map<string, string>();
  let suggestions = "";
  for (const s of extraSources) if (s.url && !sources.has(s.url)) sources.set(s.url, s.title || s.url);
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        for (;;) {
          const { value, done } = await it.next();
          if (done) {
            if (suggestions) controller.enqueue(enc.encode(`${SUGGEST_MARK}${Buffer.from(suggestions, "utf8").toString("base64")}`));
            if (sources.size) controller.enqueue(enc.encode(`${SOURCES_MARK}${JSON.stringify([...sources].slice(0, 6).map(([url, title]) => ({ url, title })))}`));
            controller.close();
            return;
          }
          if (value.type === "text") {
            controller.enqueue(enc.encode(value.text));
            return;
          }
          if (value.type === "search") {
            controller.enqueue(enc.encode(SEARCH_MARK));
            return;
          }
          if (value.type === "suggestions") suggestions = value.html;
          if (value.type === "sources") for (const s of value.sources) if (s.url && !sources.has(s.url)) sources.set(s.url, s.title || s.url);
        }
      } catch {
        // A provider failed after text had already been sent: end the answer cleanly instead of breaking the chat.
        controller.close();
      }
    },
    cancel() {
      onCancel?.();
      void it.return?.(undefined);
    },
  });
}

/** Plain text only (the tutor's stream): no markers. */
export function toPlainTextStream(events: AsyncIterable<StreamEvent>, onCancel?: () => void): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  const it = events[Symbol.asyncIterator]();
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        for (;;) {
          const { value, done } = await it.next();
          if (done) return controller.close();
          if (value.type === "text") return controller.enqueue(enc.encode(value.text));
        }
      } catch {
        controller.close();
      }
    },
    cancel() {
      onCancel?.();
      void it.return?.(undefined);
    },
  });
}
