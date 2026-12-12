// Requests every prerendered route from a running server and checks for HTTP 200.
// Usage: npm run build && npm start (in another terminal), then: node scripts/smoke.mjs [baseUrl]
import { readFileSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3000";
const manifest = JSON.parse(readFileSync(new URL("../.next/prerender-manifest.json", import.meta.url), "utf8"));
const routes = Object.keys(manifest.routes).filter((r) => !r.startsWith("/_"));
let failed = 0;
for (const r of routes) {
  const res = await fetch(base + r, { redirect: "manual" });
  if (res.status !== 200) {
    failed++;
    console.log(`${res.status} ${r}`);
  }
}
console.log(`${routes.length - failed}/${routes.length} routes returned 200`);
process.exitCode = failed ? 1 : 0;
