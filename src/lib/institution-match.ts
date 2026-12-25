/** Name matching for the institution search: spelling tolerance, prefixes and accents (used by /api/institution). */
export const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Edit distance, capped (for spelling tolerance on single words). */
function near(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    let rowMin = prev[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
      rowMin = Math.min(rowMin, prev[j]);
    }
    if (rowMin > max) return false;
  }
  return prev[b.length] <= max;
}

/** How well a name matches what was typed: every typed word must match a word (exactly, by prefix or nearly). */
export function matchScore(query: string, name: string): number {
  const q = norm(query).split(" ").filter(Boolean);
  const words = norm(name).split(" ").filter(Boolean);
  if (!q.length || !words.length) return 0;
  let score = 0;
  for (const t of q) {
    let best = 0;
    for (const w of words) {
      if (w === t) best = Math.max(best, 3);
      else if (w.startsWith(t) && t.length >= 2) best = Math.max(best, 2);
      else if (t.length >= 4 && near(t, w.slice(0, Math.max(t.length, w.length)), t.length >= 7 ? 2 : 1)) best = Math.max(best, 1.5);
    }
    if (!best) return 0;
    score += best;
  }
  return score / q.length + (norm(name).startsWith(norm(query)) ? 1 : 0);
}

