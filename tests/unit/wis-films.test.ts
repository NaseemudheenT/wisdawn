import { describe, expect, it } from "vitest";
import { filmFor, filmLength, filmLines, releasedFilms, STORIES } from "@/lib/wis-films";

describe("Wis Films", () => {
  it("releases one film on the first day of each month, starting December 2026", () => {
    expect(filmFor(2026, 11)).toBeNull();
    expect(filmFor(2026, 12)?.n).toBe(1);
    expect(filmFor(2027, 1)?.title).toBe(STORIES[1].title);
    expect(releasedFilms(Date.UTC(2026, 11, 27)).films.map((f) => f.id)).toEqual(["2026-12"]);
    expect(releasedFilms(Date.UTC(2026, 11, 31, 23, 59)).next.id).toBe("2027-01");
    expect(releasedFilms(Date.UTC(2027, 0, 1)).films.map((f) => f.id)).toEqual(["2027-01", "2026-12"]);
  });

  it("retells the stories each year with new camera angles", () => {
    const a = filmFor(2026, 12)!;
    const b = filmFor(2027, 12)!;
    expect(b.title).toBe(a.title);
    expect(b.variant).toBe(a.variant + 1);
  });

  it("gives every line a time inside its film", () => {
    for (const s of STORIES) {
      const len = filmLength(s);
      for (const [, from, to] of filmLines(s)) expect(from < to && to <= len).toBe(true);
    }
  });
});
