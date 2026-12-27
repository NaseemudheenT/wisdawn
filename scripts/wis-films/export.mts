/**
 * Writes the Wis Films due between two months to scripts/wis-films/films.json, for make.py to record.
 * Run: npx tsx scripts/wis-films/export.mts [from YYYY-MM] [to YYYY-MM]   (default: this month and the next)
 */
import { writeFileSync } from "node:fs";
import { filmFor, filmLength, filmLines } from "../../src/lib/wis-films";

const now = new Date();
const ym = (s: string | undefined, add: number) => {
  if (s) return s.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + add, 1));
  return [d.getUTCFullYear(), d.getUTCMonth() + 1] as [number, number];
};
let [y, m] = ym(process.argv[2], 0);
const [y2, m2] = ym(process.argv[3], 1);
const out = [];
while (y * 12 + m <= y2 * 12 + m2) {
  const f = filmFor(y, m);
  if (f) out.push({ ...f, length: filmLength(f), lines: filmLines(f) });
  m += 1;
  if (m > 12) [y, m] = [y + 1, 1];
}
writeFileSync("scripts/wis-films/films.json", JSON.stringify(out, null, 1));
console.log(`films.json: ${out.map((f) => f.id).join(", ")}`);
