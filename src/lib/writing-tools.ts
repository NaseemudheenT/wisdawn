/**
 * Writing Tools: Proofread, Rewrite, Friendly, Professional, Concise, Summary, Key points, List and Table.
 * With the Wisdawn AI service they are done by the AI (/api/write). Without it, Wisdawn's built-in versions run on
 * the device: careful, rule-based and honest about being simpler.
 */
export type WritingTool = "proofread" | "rewrite" | "friendly" | "professional" | "concise" | "summary" | "keypoints" | "list" | "table";

export const WRITING_TOOLS: { id: WritingTool; label: string; group: "edit" | "tone" | "shape" }[] = [
  { id: "proofread", label: "Proofread", group: "edit" },
  { id: "rewrite", label: "Rewrite", group: "edit" },
  { id: "friendly", label: "Friendly", group: "tone" },
  { id: "professional", label: "Professional", group: "tone" },
  { id: "concise", label: "Concise", group: "tone" },
  { id: "summary", label: "Summary", group: "shape" },
  { id: "keypoints", label: "Key points", group: "shape" },
  { id: "list", label: "List", group: "shape" },
  { id: "table", label: "Table", group: "shape" },
];

const sentences = (t: string) => t.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];

const TYPOS: [RegExp, string][] = [
  [/\bteh\b/gi, "the"], [/\brecieve/gi, "receive"], [/\bseperat/gi, "separat"], [/\bdefinately\b/gi, "definitely"], [/\boccured\b/gi, "occurred"],
  [/\buntill\b/gi, "until"], [/\bwich\b/gi, "which"], [/\bbecuase\b/gi, "because"], [/\bthier\b/gi, "their"], [/\bgoverment\b/gi, "government"],
  [/\b(can|don|didn|doesn|isn|wasn|aren|couldn|shouldn|wouldn|haven|hasn)t\b/gi, "$1't"], [/\bim\b/gi, "I'm"], [/\bive\b/gi, "I've"], [/\b(that|what|there)s\b(?= (a|an|the|is|was|not|my|your|it)\b)/gi, "$1's"],
  [/\balot\b/gi, "a lot"], [/\bthx\b/gi, "thanks"], [/\bpls\b|\bplz\b/gi, "please"], [/\bu\b/g, "you"], [/\br\b/g, "are"], [/\bur\b/g, "your"],
];

function proofread(t: string) {
  let s = t;
  for (const [a, b] of TYPOS) s = s.replace(a, b);
  s = s
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([,;:])(?=\S)/g, "$1 ")
    .replace(/([.!?])(?=[A-Za-z])/g, "$1 ")
    .replace(/\bi\b/g, "I")
    .replace(/\bi'(m|ll|ve|d)\b/g, "I'$1")
    .replace(/([.!?])\1+/g, "$1")
    .replace(/(^|[.!?]\s+|\n\s*)([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
  return s.trim();
}

const FILLER = /\b(really|very|just|actually|basically|literally|quite|simply|totally|kind of|sort of|in order to|at this point in time|due to the fact that)\b\s*/gi;
const CONTRACT: [RegExp, string][] = [[/\bdo not\b/gi, "don't"], [/\bcannot\b/gi, "can't"], [/\bwill not\b/gi, "won't"], [/\bit is\b/gi, "it's"], [/\bI am\b/g, "I'm"], [/\bwe are\b/gi, "we're"], [/\byou are\b/gi, "you're"], [/\bthat is\b/gi, "that's"]];
const EXPAND: [RegExp, string][] = [[/\bdon't\b/gi, "do not"], [/\bcan't\b/gi, "cannot"], [/\bwon't\b/gi, "will not"], [/\bit's\b/gi, "it is"], [/\bI'm\b/g, "I am"], [/\bwe're\b/gi, "we are"], [/\byou're\b/gi, "you are"], [/\bthat's\b/gi, "that is"], [/\bgonna\b/gi, "going to"], [/\bwanna\b/gi, "want to"], [/\bhey\b/gi, "Hello"], [/\bguys\b/gi, "everyone"], [/\bok\b/gi, "all right"], [/\bthanks\b/gi, "thank you"]];

/** Scores sentences by how many of the text's frequent words they hold, to pick the most central ones. */
function central(t: string, n: number) {
  const ss = sentences(t);
  if (ss.length <= n) return ss;
  const freq = new Map<string, number>();
  for (const w of t.toLowerCase().match(/[a-z\u00c0-\u024f]{4,}/g) ?? []) freq.set(w, (freq.get(w) ?? 0) + 1);
  const score = (s: string) => (s.toLowerCase().match(/[a-z\u00c0-\u024f]{4,}/g) ?? []).reduce((a, w) => a + (freq.get(w) ?? 0), 0) / Math.max(4, s.split(" ").length);
  const keep = new Set(ss.map((s, i) => [score(s) + (i === 0 ? 0.5 : 0), i] as const).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]));
  return ss.filter((_, i) => keep.has(i));
}

export function offlineWrite(tool: WritingTool, text: string): string {
  const t = text.trim();
  switch (tool) {
    case "proofread":
    case "rewrite":
      return proofread(t);
    case "friendly":
      return CONTRACT.reduce((s, [a, b]) => s.replace(a, b), proofread(t));
    case "professional":
      return proofread(EXPAND.reduce((s, [a, b]) => s.replace(a, b), proofread(t)).replace(/!+/g, "."));
    case "concise":
      return proofread(t.replace(FILLER, "")).replace(/\s{2,}/g, " ");
    case "summary":
      return central(t, Math.min(3, Math.max(1, Math.ceil(sentences(t).length / 4)))).join(" ");
    case "keypoints":
      return central(t, Math.min(6, Math.max(2, Math.ceil(sentences(t).length / 3)))).map((s) => `• ${s}`).join("\n");
    case "list": {
      const items = t.includes("\n") ? t.split(/\n+/) : sentences(t);
      return items.map((s) => s.replace(/^[-•*\d.)\s]+/, "").trim()).filter(Boolean).map((s) => `• ${s}`).join("\n");
    }
    case "table": {
      const rows = t.split(/\n+/).map((l) => l.split(/\s*(?:\||\t|:| - |,)\s*/).map((c) => c.trim()).filter(Boolean)).filter((r) => r.length);
      const cols = Math.max(2, ...rows.map((r) => r.length));
      const pad = (r: string[]) => [...r, ...Array(cols - r.length).fill("")];
      const [head, ...body] = rows.length > 1 ? rows : [["Item", "Detail"], ...rows];
      return [`| ${pad(head).join(" | ")} |`, `| ${Array(cols).fill("---").join(" | ")} |`, ...body.map((r) => `| ${pad(r).join(" | ")} |`)].join("\n");
    }
  }
}

/** Runs a tool: the AI when it's set up, otherwise the built-in version. */
/** "Describe your change": only the Wisdawn AI service can follow a free instruction. null when it isn't set up. */
export async function runCustomChange(instruction: string, text: string): Promise<string | null> {
  try {
    const r = await fetch("/api/write", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool: "custom", instruction, text }) });
    if (!r.ok) return null;
    return ((await r.json()) as { text?: string }).text ?? null;
  } catch {
    return null;
  }
}

/**
 * Marks which words of the new text are new or changed, so the result shows what Writing Tools did
 * (longest common run of words; for very long texts nothing is marked).
 */
export function markChanges(before: string, after: string): { t: string; changed: boolean }[] {
  const tok = (x: string) => x.match(/\s+|[^\s]+/g) ?? [];
  const a = tok(before).filter((w) => w.trim());
  const b = tok(after);
  const words = b.filter((w) => w.trim());
  if (a.length * words.length > 400_000) return [{ t: after, changed: false }];
  const n = a.length, m = words.length;
  const L: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === words[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const same = new Set<number>();
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] === words[j]) { same.add(j); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  const out: { t: string; changed: boolean }[] = [];
  let k = 0;
  for (const w of b) {
    const changed = w.trim() ? !same.has(k++) : false;
    const last = out[out.length - 1];
    if (last && last.changed === changed) last.t += w;
    else if (last && !w.trim()) last.t += w;
    else out.push({ t: w, changed });
  }
  return out;
}

export async function runWritingTool(tool: WritingTool, text: string): Promise<{ text: string; by: "ai" | "device" }> {
  try {
    const r = await fetch("/api/write", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool, text }) });
    if (r.ok) {
      const j = (await r.json()) as { text?: string };
      if (j.text) return { text: j.text, by: "ai" };
    }
  } catch {}
  return { text: offlineWrite(tool, text), by: "device" };
}
