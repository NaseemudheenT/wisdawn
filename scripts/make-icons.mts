/**
 * Write Wisdawn's logo files (app icon, PWA, maskable and Apple icons, favicon, the emblem artwork and the glass logo's
 * mark). The drawing lives in scripts/brand/make-logo.py; this runs it.
 * Run: npx tsx scripts/make-icons.mts (needs python3, rsvg-convert and ImageMagick's convert).
 */
import { execFileSync } from "node:child_process";

execFileSync("python3", ["scripts/brand/make-logo.py"], { stdio: "inherit" });
