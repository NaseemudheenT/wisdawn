import { describe, expect, it } from "vitest";
import { offlineWrite } from "@/lib/writing-tools";

describe("Writing Tools on the device", () => {
  it("proofreads spacing, capitals, i and common slips", () => {
    expect(offlineWrite("proofread", "i think teh answer is   right .it was wich one")).toBe("I think the answer is right. It was which one");
  });
  it("changes tone", () => {
    expect(offlineWrite("professional", "hey guys, i can't come, thanks!")).toBe("Hello everyone, I cannot come, thank you.");
    expect(offlineWrite("friendly", "I am sure we do not need it.")).toBe("I'm sure we don't need it.");
  });
  it("shapes text into a list and a table", () => {
    expect(offlineWrite("list", "Bring a pen. Bring water. Be on time.")).toBe("• Bring a pen.\n• Bring water.\n• Be on time.");
    expect(offlineWrite("table", "Subject: Day\nPhysics: Monday\nMaths: Tuesday")).toBe("| Subject | Day |\n| --- | --- |\n| Physics | Monday |\n| Maths | Tuesday |");
  });
  it("summarises to its most central sentences", () => {
    const t = "Photosynthesis makes glucose in leaves. Plants use light energy for photosynthesis. The weather was nice. Photosynthesis gives out oxygen from leaves.";
    expect(offlineWrite("summary", t)).toContain("Photosynthesis");
  });
});

describe("missing apostrophes", () => {
  it("fixes them and the professional tone expands them", () => {
    expect(offlineWrite("proofread", "i cant come, im sorry")).toBe("I can't come, I'm sorry");
    expect(offlineWrite("professional", "hey guys, i cant come to teh class tomorrow .i will send my notes")).toBe("Hello everyone, I cannot come to the class tomorrow. I will send my notes");
  });
});

describe("markChanges", () => {
  it("marks only the words that changed", async () => {
    const { markChanges } = await import("@/lib/writing-tools");
    const parts = markChanges("i cant come to teh class", "I can't come to the class");
    expect(parts.filter((p) => p.changed).map((p) => p.t.trim())).toEqual(["I can't", "the"]);
    expect(parts.map((p) => p.t).join("")).toBe("I can't come to the class");
  });
});
