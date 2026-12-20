import { describe, expect, it } from "vitest";
import { arithmetic, isKnowledgeQuestion, smallTalk } from "@/lib/wis-chat";

describe("Wis conversation without the AI service", () => {
  it("answers everyday talk like a friend, never with an encyclopedia", () => {
    for (const q of ["how are you", "Hey Wis, how are you?", "I'm tired", "tell me a joke", "who are you", "good night", "I'm stressed about my exam", "thanks you're the best"])
      if (!/thanks/.test(q)) expect(smallTalk(q, { name: "Tameem" }), q).toBeTruthy();
    expect(smallTalk("how are you", { name: "Tameem Ali" })).toMatch(/Tameem/);
  });
  it("does not treat talk or commands as knowledge questions", () => {
    for (const q of ["how are you", "I like football", "open campus", "you are funny"]) expect(isKnowledgeQuestion(q), q).toBe(false);
    for (const q of ["What is photosynthesis?", "who was Marie Curie", "explain Newton's laws", "Where is Edinburgh?"]) expect(isKnowledgeQuestion(q), q).toBe(true);
  });
  it("works out sums safely", () => {
    expect(arithmetic("what is 12 * (3 + 4)")).toMatch(/= 84$/);
    expect(arithmetic("15% of 240")).toBe("15% of 240 is 36.");
    expect(arithmetic("what is 2^10")).toMatch(/= 1024$/);
    expect(arithmetic("what is love")).toBeNull();
    expect(arithmetic("alert(1)")).toBeNull();
  });
  it("points someone in danger to people who can help", () => {
    expect(smallTalk("I want to die")).toMatch(/emergency|helpline/);
  });
});
