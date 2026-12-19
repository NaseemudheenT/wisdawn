import { describe, expect, it } from "vitest";
import { cleanCommand, formatTime, understand } from "@/lib/wis-intents";

describe("Wis understands commands", () => {
  it("drops the wake word and filler", () => {
    expect(cleanCommand("Hey Wis, please open reels!")).toBe("open reels");
  });
  it("goes to features", () => {
    expect(understand("wis go to reels")).toMatchObject({ kind: "go", href: "/reels" });
    expect(understand("Hey Wis take me to the ocean")).toMatchObject({ kind: "go", href: "/explore/ocean" });
    expect(understand("open settings")).toMatchObject({ kind: "go", href: "/settings" });
  });
  it("changes the time of day", () => {
    expect(understand("wis turn into evening")).toEqual({ kind: "phase", to: "evening" });
    expect(understand("make it night")).toEqual({ kind: "phase", to: "night" });
    expect(understand("switch to dark mode")).toEqual({ kind: "phase", to: "dark" });
  });
  it("switches course", () => {
    expect(understand("switch to French")).toMatchObject({ kind: "course", id: "french" });
    expect(understand("start the space course")).toMatchObject({ kind: "course", id: "space" });
    expect(understand("learn python")).toMatchObject({ kind: "course", id: "coding" });
  });
  it("tells the time and date, anywhere", () => {
    expect(understand("what time is it")).toEqual({ kind: "time" });
    expect(understand("what's the time in Tokyo")).toMatchObject({ kind: "time", zone: "Asia/Tokyo" });
    expect(understand("what is the date")).toEqual({ kind: "date" });
    expect(formatTime(new Date("2026-12-19T07:00:00Z"), "Asia/Tokyo")).toMatch(/4:00/);
  });
  it("changes language, music and focus", () => {
    expect(understand("change the language to Hindi")).toMatchObject({ kind: "language", code: "hi" });
    expect(understand("play calm music")).toEqual({ kind: "music", on: true });
    expect(understand("start a focus timer for 15")).toEqual({ kind: "focus", minutes: 15 });
  });
  it("sends questions on", () => {
    expect(understand("what is a black hole")).toMatchObject({ kind: "ask", topic: "black hole" });
    expect(understand("tell me about the Great Barrier Reef")).toMatchObject({ kind: "ask", topic: "great barrier reef" });
  });
});
