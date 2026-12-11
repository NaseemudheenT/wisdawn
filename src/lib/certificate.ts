/**
 * Certificate codes. Each code carries the level, score and date, plus a checksum made
 * from those and the learner's name, so anyone can check that the printed details have
 * not been changed: /verify recomputes the checksum from the code and the name.
 */
function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).toUpperCase().padStart(7, "0").slice(-7);
}
const clean = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

export function certificateCode(name: string, level: string, score: number, isoDate: string) {
  const d = isoDate.slice(0, 10).replaceAll("-", "");
  return `WD-${level.toUpperCase().replace("PRE-A1", "PA1")}-${score}-${d}-${hash(`${clean(name)}|${level.toUpperCase()}|${score}|${d}`)}`;
}

export type CheckResult = { ok: true; level: string; score: number; date: string } | { ok: false; reason: string };

export function verifyCode(rawCode: string, name: string): CheckResult {
  const code = rawCode.trim().toUpperCase().replace(/\s+/g, "");
  const m = /^WD-(PA1|A1|A2|B1|B2|C1|C2)-(\d{1,3})-(\d{8})-([0-9A-Z]{7})$/.exec(code);
  if (!m) return { ok: false, reason: "This is not a Wisdawn certificate code. Codes look like WD-A1-92-20261211-1A2B3C4." };
  if (!name.trim()) return { ok: false, reason: "Enter the name printed on the certificate." };
  const level = m[1] === "PA1" ? "PRE-A1" : m[1];
  const score = Number(m[2]);
  if (hash(`${clean(name)}|${level}|${score}|${m[3]}`) !== m[4]) return { ok: false, reason: "The code does not match this name. Check the spelling of the name and the code." };
  const date = `${m[3].slice(0, 4)}-${m[3].slice(4, 6)}-${m[3].slice(6, 8)}`;
  return { ok: true, level: level === "PRE-A1" ? "Pre-A1 Foundations" : level === "A1" ? "A1 Beginner" : level, score, date };
}
