import { describe, expect, it } from "vitest";
import { exportNotes, marksIn, searchBook } from "@/lib/reader-notes";

describe("reader highlights", () => {
  it("finds a highlight inside a fragment", () => {
    expect(marksIn("The cat sat on the mat.", [{ text: "sat on", color: "yellow" }])).toEqual([{ start: 8, end: 14, color: "yellow" }]);
  });
  it("marks the whole fragment when the highlight covers it", () => {
    expect(marksIn("on the mat.", [{ text: "The cat sat on the mat. Then it slept.", color: "green" }])).toEqual([{ start: 0, end: 11, color: "green" }]);
  });
  it("follows a highlight across a page break", () => {
    const h = [{ text: "walked slowly into the dark forest and waited", color: "blue" as const }];
    expect(marksIn("At night she walked slowly into the dark", h)).toEqual([{ start: 13, end: 40, color: "blue" }]);
    expect(marksIn("dark forest and waited. Morning came.", h)[0]).toMatchObject({ start: 0, color: "blue" });
  });
});

describe("search and export", () => {
  const chapters = [{ title: "One", paragraphs: ["The fox ran. The fox hid."] }, { title: "Two", paragraphs: ["No animals here."] }];
  it("finds every match with a snippet", () => {
    const r = searchBook(chapters, "fox");
    expect(r).toHaveLength(2);
    expect(r[0]).toMatchObject({ chapter: 0, para: 0 });
    expect(searchBook(chapters, "x")).toHaveLength(0);
  });
  it("exports notes in reading order", () => {
    const text = exportNotes("Book", chapters, { highlights: [{ id: "a", chapter: 1, text: "No animals", color: "pink", note: "odd", at: 2 }, { id: "b", chapter: 0, text: "fox ran", color: "yellow", at: 1 }], bookmarks: [] });
    expect(text.indexOf("fox ran")).toBeLessThan(text.indexOf("No animals"));
    expect(text).toContain("Note: odd");
  });
});
