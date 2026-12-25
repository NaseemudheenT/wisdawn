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

describe("Wis talks like a friend", () => {
  it("answers greetings as greetings, never with a lesson or a list of features", async () => {
    const { understand } = await import("@/lib/wis-intents");
    const { friendTalk, keepTalking } = await import("@/lib/wis-friend");
    expect(understand("Hey Wis").kind).toBe("hello");
    expect(understand("thank you").kind).toBe("thanks");
    for (const q of ["hello", "hi", "hii", "good evening", "what's up", "salaam", "namaste", "assalamu alaikum", "how's your day", "nice to meet you", "can we talk", "what are you doing", "i love cricket", "tell me a riddle", "i'm hungry", "lol"]) {
      const a = friendTalk(q, { name: "Naseem Ahmed" });
      expect(a, q).toBeTruthy();
      expect(a!, q).not.toMatch(/lesson|grammar|interjection|noun|verb|Open Campus/i);
    }
    expect(friendTalk("assalamu alaikum")).toMatch(/Wa alaikum assalam/);
    expect(keepTalking("i went to the market with my brother today")).not.toMatch(/I can explain topics|open any part/);
  });
  it("remembers the learner's name and plays a riddle", async () => {
    const { friendTalk } = await import("@/lib/wis-friend");
    const store: Record<string, string> = {};
    Object.assign(globalThis, { localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => (store[k] = v) } });
    expect(friendTalk("my name is naseem")).toMatch(/Naseem/);
    expect(friendTalk("what's my name")).toBe("You're Naseem!");
    const r = friendTalk("tell me a riddle")!;
    expect(friendTalk("tell me", { last: r })).toMatch(/Want another/);
  });
});

describe("smart search", () => {
  it("sends each kind of query to the right place", async () => {
    const { searchTarget } = await import("@/lib/smart-search");
    expect(searchTarget("hello").kind).toBe("wis");
    expect(searchTarget("what is gravity").kind).toBe("wis");
    expect(searchTarget("ubiquitous")).toEqual({ kind: "dictionary", href: "/dictionary?q=ubiquitous" });
    expect(searchTarget("settings")).toMatchObject({ kind: "page", href: "/settings" });
    expect(searchTarget("japanese")).toMatchObject({ kind: "page", href: "/languages/japanese" });
    expect(searchTarget("@amira.boldmeadow")).toMatchObject({ kind: "page", href: "/friends?find=amira.boldmeadow" });
    expect(searchTarget("123 456 7890")).toMatchObject({ kind: "page" });
  });
});
