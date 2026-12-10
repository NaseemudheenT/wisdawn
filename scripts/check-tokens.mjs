// Fails if the documented tokens in src/data/tokens.ts drift from src/app/globals.css.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const doc = readFileSync(new URL("../src/data/tokens.ts", import.meta.url), "utf8");
const block = (sel) => {
  const start = css.indexOf(`${sel} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2].toLowerCase()]));
};
const light = block(":root");
const dark = block(".dark");
let bad = 0;
for (const m of doc.matchAll(/name: "([\w-]+)", light: "(#[0-9a-f]{6})", dark: "(#[0-9a-f]{6})"/gi)) {
  if (!(m[1] in light)) continue;
  const [, name, l, d] = m;
  if (light[name] !== l.toLowerCase()) {
    bad++;
    console.log(`light --${name}: css ${light[name]} vs docs ${l}`);
  }
  if (dark[name] !== d.toLowerCase()) {
    bad++;
    console.log(`dark  --${name}: css ${dark[name]} vs docs ${d}`);
  }
}
console.log(bad ? `${bad} token(s) out of sync` : "Tokens in sync");
process.exitCode = bad ? 1 : 0;
