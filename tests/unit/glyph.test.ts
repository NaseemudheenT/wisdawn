import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EMOJI_RE, hasGlyph, noEmoji } from "@/components/ui/glyph";

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : /\.(ts|tsx)$/.test(f) ? [join(dir, f)] : []));

describe("no emoji in Wisdawn", () => {
  it("every emoji key in the code has a Wisdawn icon or flag", () => {
    const missing = new Set<string>();
    for (const f of files("src")) {
      if (f.endsWith("glyph.tsx")) continue;
      for (const m of readFileSync(f, "utf8").matchAll(EMOJI_RE)) if (!hasGlyph(m[0])) missing.add(`${m[0]} (${f})`);
    }
    expect([...missing]).toEqual([]);
  });
  it("strips emoji from text but keeps typographic signs", () => {
    expect(noEmoji("✨ Made by Wis")).toBe("Made by Wis");
    expect(noEmoji("☐ Tick box ✓")).toBe("☐ Tick box ✓");
  });
});
