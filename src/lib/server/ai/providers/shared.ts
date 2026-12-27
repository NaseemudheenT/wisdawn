import type { AIPart } from "../types";

/** Reads at most 2 KB of an error body, only so the error can be classified. It is never logged or returned. */
export async function peekBody(r: Response): Promise<string> {
  try {
    const t = await r.text();
    return t.slice(0, 2048);
  } catch {
    return "";
  }
}

export const parts = (content: string | AIPart[]): AIPart[] => (typeof content === "string" ? [{ type: "text", text: content }] : content);

/**
 * Some free reasoning models write their private reasoning inside <think>…</think> in the answer itself. This
 * keeps it out of what the learner sees, even when the tags arrive split across chunks.
 */
export function thinkFilter() {
  let inside = false;
  let carry = "";
  return (chunk: string): string => {
    let s = carry + chunk;
    carry = "";
    let out = "";
    for (;;) {
      if (inside) {
        const end = s.indexOf("</think>");
        if (end < 0) {
          // Keep a possible partial closing tag for the next chunk.
          carry = s.slice(-8);
          return out;
        }
        s = s.slice(end + 8);
        inside = false;
      } else {
        const start = s.indexOf("<think>");
        if (start < 0) {
          const partial = s.lastIndexOf("<");
          if (partial >= 0 && "<think>".startsWith(s.slice(partial))) {
            carry = s.slice(partial);
            return out + s.slice(0, partial);
          }
          return out + s;
        }
        out += s.slice(0, start);
        s = s.slice(start + 7);
        inside = true;
      }
    }
  };
}
