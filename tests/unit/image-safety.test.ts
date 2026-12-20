import { describe, expect, it } from "vitest";
import { verdict } from "@/lib/image-safety";

const p = (o: Record<string, number>) => Object.entries(o).map(([className, probability]) => ({ className, probability }));

describe("image safety rule", () => {
  it("blocks explicit and clearly sexual pictures", () => {
    expect(verdict(p({ Porn: 0.7, Neutral: 0.2 })).safe).toBe(false);
    expect(verdict(p({ Porn: 0.3, Hentai: 0.3 })).safe).toBe(false);
    expect(verdict(p({ Sexy: 0.8 })).safe).toBe(false);
  });
  it("lets ordinary pictures through", () => {
    expect(verdict(p({ Neutral: 0.9, Drawing: 0.05 })).safe).toBe(true);
    expect(verdict(p({ Sexy: 0.4, Neutral: 0.55 })).safe).toBe(true);
  });
});
