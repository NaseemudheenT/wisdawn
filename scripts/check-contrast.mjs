// Checks WCAG 2.2 contrast for every text/background pair the design uses.
// Reads values straight from src/app/globals.css so it can't drift. Run: node scripts/check-contrast.mjs
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
function block(selector) {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}
const themes = { light: block(":root"), dark: block(".dark") };
// Gradient end points of the brand fill, read from --grad-brand.
for (const [sel, t] of [[":root", themes.light], [".dark", themes.dark]]) {
  const start = css.indexOf(`${sel} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  const g = body.match(/--grad-brand:[^;]*/)?.[0].match(/#[0-9a-f]{6}/gi) ?? [];
  t["grad-start"] = g[0];
  t["grad-end"] = g[g.length - 1];
}

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum]  4.5 = normal text, 3 = large text / UI parts
const pairs = [
  ["fg", "canvas", 4.5], ["fg", "surface", 4.5], ["fg-2", "surface", 4.5], ["fg-2", "canvas", 4.5],
  ["fg-3", "surface", 4.5], ["fg-3", "canvas", 4.5], ["fg-3", "subtle", 4.5],
  ["on-ink", "brand-solid", 4.5], ["on-ink", "grad-start", 4.5], ["on-ink", "grad-end", 4.5], ["ink", "surface", 4.5], ["ink", "canvas", 4.5], ["ink-soft-fg", "ink-soft", 4.5],
  ["on-hl", "hl", 4.5], ["fg", "hl-soft", 4.5],
  ["ok", "surface", 4.5], ["ok", "ok-soft", 4.5], ["bad", "surface", 4.5], ["bad", "bad-soft", 4.5],
  ["warn", "warn-soft", 4.5], ["info", "info-soft", 4.5], ["flame", "flame-soft", 3], ["quill", "quill-soft", 4.5],
  ["flame", "surface", 3], ["quill", "surface", 4.5], ["line-strong", "surface", 1.5],
];

let failures = 0;
for (const [name, t] of Object.entries(themes)) {
  for (const [f, b, min] of pairs) {
    if (!t[f] || !t[b]) continue;
    const r = ratio(t[f], t[b]);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(`${ok ? "pass" : "FAIL"}  ${name.padEnd(5)} ${f.padEnd(12)} on ${b.padEnd(10)} ${r.toFixed(2)} (needs ${min})`);
  }
}
console.log(failures ? `\n${failures} pair(s) below target` : "\nAll pairs meet their target");
process.exitCode = failures ? 1 : 0;
