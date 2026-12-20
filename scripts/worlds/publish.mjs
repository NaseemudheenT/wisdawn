/**
 * Publish rendered world plates to the app: every PNG named <env>-<plate>.png in the renders folder becomes
 * public/worlds/<env>/<plate>-<width>.avif and .webp at the engine's widths (1024, 1600, 2048).
 *
 *   node scripts/worlds/publish.mjs /home/claude/renders [env-plate ...]
 */
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const WIDTHS = [1024, 1600, 2048];
const src = process.argv[2] ?? "/home/claude/renders";
const only = new Set(process.argv.slice(3));
const files = readdirSync(src).filter((f) => /^[a-z]+-[a-z]+\.png$/.test(f) && (!only.size || only.has(f.replace(/\.png$/, ""))));
let total = 0;
for (const f of files) {
  const [env, plate] = f.replace(/\.png$/, "").split("-");
  const dir = join("public", "worlds", env);
  mkdirSync(dir, { recursive: true });
  for (const w of WIDTHS) {
    // Plates rendered at 1600 px are scaled up with Lanczos for the 2048 file, so every srcset width is honest.
    const img = sharp(join(src, f)).resize({ width: w, kernel: "lanczos3" });
    const avif = join(dir, `${plate}-${w}.avif`);
    const webp = join(dir, `${plate}-${w}.webp`);
    await img.clone().avif({ quality: w >= 2048 ? 52 : 56, effort: 6, chromaSubsampling: "4:2:0" }).toFile(avif);
    await img.clone().webp({ quality: w >= 2048 ? 74 : 78, effort: 5 }).toFile(webp);
    total += statSync(avif).size + statSync(webp).size;
    console.log(env, plate, w, `avif ${(statSync(avif).size / 1024).toFixed(0)} KB`, `webp ${(statSync(webp).size / 1024).toFixed(0)} KB`);
  }
}
console.log(`published ${files.length} plates, ${(total / 1048576).toFixed(1)} MB`);
