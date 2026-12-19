/**
 * Write Wisdawn's app icons from the emblem artwork in src/components/art/brand.tsx:
 * src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico and the install icons in public/icons.
 * Run: npx tsx scripts/make-icons.mts (needs rsvg-convert and ImageMagick's convert for the PNG and ICO files).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { markParts } from "../src/components/art/brand";

const m = markParts("m");
const svg = renderToStaticMarkup(createElement("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 64 64" }, createElement("defs", null, m.defs), m.body));
writeFileSync("src/app/icon.svg", svg);
// Full-bleed artwork for maskable icons and the Apple icon: the platform rounds the corners itself.
const bleed = svg.replace('viewBox="0 0 64 64"', 'viewBox="2 2 60 60"').replace(/rx="14\.5"/g, 'rx="0"').replace(/<rect x="2\.4"[^>]*\/>/, "");
mkdirSync("public/icons", { recursive: true });
const tmp = "public/icons/.full.svg";
writeFileSync(tmp, bleed);
const png = (src: string, size: number, out: string) => execFileSync("rsvg-convert", ["-w", String(size), "-h", String(size), src, "-o", out]);
png("src/app/icon.svg", 192, "public/icons/icon-192.png");
png("src/app/icon.svg", 512, "public/icons/icon-512.png");
png(tmp, 512, "public/icons/maskable-512.png");
png(tmp, 180, "src/app/apple-icon.png");
for (const s of [16, 32, 48]) png("src/app/icon.svg", s, `/tmp/wisdawn-fav${s}.png`);
execFileSync("convert", ["/tmp/wisdawn-fav16.png", "/tmp/wisdawn-fav32.png", "/tmp/wisdawn-fav48.png", "src/app/favicon.ico"]);
rmSync(tmp);
console.log("Icons written.");
