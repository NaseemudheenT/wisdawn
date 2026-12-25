import { describe, expect, it } from "vitest";
import { CLIMATE, climateWeather } from "@/lib/climate";
import { previewOf, when } from "@/lib/chat-recent";
import { isBusyPath } from "@/lib/app-version";
import type { ChatMessage } from "@/lib/chat";
import { themeScript } from "@/lib/theme";

const count = (scene: string, season: "winter" | "spring" | "summer" | "autumn") => {
  const out: Record<string, number> = {};
  for (let day = 20000; day < 20120; day++) for (let h = 0; h < 24; h += 3) out[climateWeather(scene, season, day, h)] = (out[climateWeather(scene, season, day, h)] ?? 0) + 1;
  return out;
};

describe("Auto weather follows each place's climate", () => {
  it("covers every place", () => {
    for (const s of ["london", "rio", "beijing", "seoul", "moscow", "istanbul", "bali", "kilimanjaro", "amsterdam", "dubai"]) expect(CLIMATE[s as keyof typeof CLIMATE], s).toBeTruthy();
  });
  it("keeps deserts dry and brings snow to Moscow in winter", () => {
    const dubai = count("dubai", "winter");
    expect(dubai.rain ?? 0).toBe(0);
    expect(dubai.snow ?? 0).toBe(0);
    expect(count("moscow", "winter").snow ?? 0).toBeGreaterThan(100);
    expect(count("delhi", "winter").fog ?? 0).toBeGreaterThan(80);
  });
  it("never snows in the tropics, and flips seasons south of the equator", () => {
    expect(count("bali", "winter").snow ?? 0).toBe(0);
    expect(count("rio", "summer").snow ?? 0).toBe(0);
    // Sydney's December (northern winter) is its summer: mostly clear.
    const syd = count("sydney", "winter");
    expect(syd.clear).toBeGreaterThan(600);
  });
  it("stays the same for three hours, then can change", () => {
    expect(climateWeather("london", "autumn", 20500, 9)).toBe(climateWeather("london", "autumn", 20500, 11));
    const seen = new Set(Array.from({ length: 8 }, (_, k) => climateWeather("london", "autumn", 20500, k * 3)));
    expect(seen.size).toBeGreaterThan(1);
  });
  it("the first-paint script uses the same climate table", () => {
    const js = themeScript;
    expect(js).toContain("wisdawn-last-scene");
    expect(js).toContain('"moscow"');
  });
});

describe("WisTalk chat list", () => {
  const base: ChatMessage = { id: "1", room: "dm:a:b", sender: "a", kind: "text", created_at: "2026-12-25T08:00:00Z", text: "Hello   there\nfriend" };
  it("makes one-line previews for every kind of message", () => {
    expect(previewOf(base)).toBe("Hello there friend");
    expect(previewOf({ ...base, kind: "call", call: { room: "x", video: true } })).toBe("Video call");
    expect(previewOf({ ...base, kind: "meeting" })).toBe("WisMeeting invite");
    expect(previewOf({ ...base, kind: "file", file: { path: "p", name: "notes.pdf", type: "application/pdf", size: 1, iv: "" } })).toBe("File: notes.pdf");
    expect(previewOf({ ...base, locked: true })).toBe("Encrypted message");
  });
  it("shows times like a phone", () => {
    const now = Date.parse("2026-12-25T10:00:00Z");
    expect(when("2026-12-25T09:59:30Z", now)).toBe("now");
    expect(when("2026-12-24T09:00:00Z", now)).toBe("Yesterday");
  });
});

describe("Automatic updates", () => {
  it("never reloads by itself in lessons, tests, calls or meetings", () => {
    for (const p of ["/lesson/en/a1-1", "/practice-session", "/live", "/wistalk", "/campus", "/placement"]) expect(isBusyPath(p), p).toBe(true);
    for (const p of ["/home", "/courses", "/settings", "/reels"]) expect(isBusyPath(p), p).toBe(false);
  });
});

describe("First paint and the live sky agree", () => {
  it("picks the same weather in the boot script as in the app", async () => {
    const vm = await import("node:vm");
    const { localDayNumber, seasonOn } = await import("@/lib/theme");
    for (const scene of ["london", "moscow", "dubai", "bali", "rio", "delhi"]) {
      for (const iso of ["2026-12-25T07:30:00", "2026-07-03T14:10:00", "2026-04-11T22:45:00"]) {
        const store: Record<string, string> = { "wisdawn-last-scene": scene };
        const dataset: Record<string, string> = {};
        const el = { dataset, classList: { toggle() {}, add() {}, remove() {} }, style: { setProperty() {} }, setAttribute() {} };
        const RealDate = Date;
        const fixed = new RealDate(iso);
        class FakeDate extends RealDate {
          constructor(...a: unknown[]) {
            super(...((a.length ? a : [fixed.getTime()]) as [number]));
          }
          static now() {
            return fixed.getTime();
          }
        }
        const ctx = {
          localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => void (store[k] = v), removeItem: () => {} },
          document: { documentElement: el, querySelector: () => null },
          window: { matchMedia: () => ({ matches: false }) },
          matchMedia: () => ({ matches: false }),
          navigator: { userAgent: "" },
          Date: FakeDate,
          JSON,
          Math,
        };
        vm.runInNewContext(themeScript, ctx);
        const want = climateWeather(scene, seasonOn(fixed), localDayNumber(fixed), fixed.getHours());
        expect(dataset.weather, `${scene} ${iso}`).toBe(want);
      }
    }
  });
});

describe("WisTalk message rules", () => {
  it("lets friendly talk and respectful romance between adults through", async () => {
    const { checkMessage } = await import("@/lib/message-safety");
    for (const m of ["Good morning! Ready for the French test?", "You looked lovely today", "I really like you, want to get coffee?", "I live in Essex and study in Sussex", "Biology: sex cells are called gametes"])
      expect(checkMessage(m, { minor: false }).ok, m).toBe(true);
  });
  it("stops explicit content and threats for everyone", async () => {
    const { checkMessage } = await import("@/lib/message-safety");
    for (const m of ["send me nudes", "s3nd n00des", "let's have sex", "kys"]) expect(checkMessage(m, { minor: false }).ok, m).toBe(false);
  });
  it("is stricter for young learners", async () => {
    const { checkMessage } = await import("@/lib/message-safety");
    for (const m of ["be my girlfriend", "add me on snapchat", "my number is 98765 43210", "where do you live", "don't tell your parents"]) expect(checkMessage(m, { minor: true }).ok, m).toBe(false);
    expect(checkMessage("be my girlfriend", { minor: false }).ok).toBe(true);
    expect(checkMessage("Can you help with question 4?", { minor: true }).ok).toBe(true);
  });
});

describe("Institution search matching", () => {
  it("tolerates spelling mistakes, accents and prefixes", async () => {
    const { matchScore } = await import("@/lib/institution-match");
    expect(matchScore("Pondicherry Universty", "Pondicherry University")).toBeGreaterThan(0);
    expect(matchScore("kendrya vidyalaya", "Kendriya Vidyalaya No. 1")).toBeGreaterThan(0);
    expect(matchScore("Universidad Autonoma", "Universidad Autónoma de Madrid")).toBeGreaterThan(0);
    expect(matchScore("Oxford", "University of Oxford")).toBeGreaterThan(0);
    expect(matchScore("Oxford", "Harvard University")).toBe(0);
    expect(matchScore("Sri Manakula", "Sri Manakula Vinayagar Engineering College")).toBeGreaterThan(matchScore("Sri", "Sri Manakula Vinayagar Engineering College") - 1);
  });
});

describe("festival greetings", () => {
  it("greets by the learner's country and day", async () => {
    const { festivalOn, ALL_FESTIVALS } = await import("@/data/festivals");
    expect(festivalOn(new Date(2026, 11, 25), undefined, "", "India")?.key).toBe("christmas");
    expect(festivalOn(new Date(2027, 0, 26), undefined, "", "Australia")?.key).toBe("australia-day");
    expect(festivalOn(new Date(2027, 0, 26), undefined, "", "India")?.key).toBe("republic");
    expect(festivalOn(new Date(2027, 7, 15), undefined, "", "France")).toBeNull();
    expect(festivalOn(new Date(2027, 2, 10), undefined, "", "United Arab Emirates")?.art).toBe("eid");
    expect(festivalOn(new Date(2027, 4, 5), "2008-05-05", "Sam")?.art).toBe("birthday");
    for (const f of ALL_FESTIVALS) expect(f.title.length).toBeGreaterThan(3);
  });
});
