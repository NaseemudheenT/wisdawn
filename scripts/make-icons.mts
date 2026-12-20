/**
 * Write Wisdawn's app icons from the owner's W mark in scripts/brand/app-icon.svg (the app icon only; the brand mark
 * inside the app stays in src/components/art/brand.tsx):
 * src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico and the install icons in public/icons.
 * Run: npx tsx scripts/make-icons.mts (needs rsvg-convert and ImageMagick's convert for the PNG and ICO files).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const svg = readFileSync("scripts/brand/app-icon.svg", "utf8").replace(/\s*<!--[\s\S]*?-->/g, "");
writeFileSync("src/app/icon.svg", svg);
// Full-bleed artwork for maskable icons and the Apple icon: the platform rounds the corners itself.
// The mark is drawn smaller there so it stays inside the round safe zone of maskable icons.
const bleed = svg.replace('viewBox="0 0 64 64"', 'viewBox="2.4 2.4 59.2 59.2"').replace(/rx="14\.5"/g, 'rx="0"').replace("scale(0.8)", "scale(0.64)");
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
