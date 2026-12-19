import { describe, expect, it } from "vitest";
import { PLANETS, distanceAU, lightMinutes, periodDays, position } from "@/data/space";

const get = (id: string) => PLANETS.find((p) => p.id === id)!;
const angle = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe("planet positions", () => {
  it("puts Earth and Mars in line at the January 2025 opposition", () => {
    const t = Date.UTC(2025, 0, 16);
    expect(angle(position(get("earth"), t).lon, position(get("mars"), t).lon)).toBeLessThan(3);
  });
  it("puts Earth and Jupiter in line at the December 2024 opposition", () => {
    const t = Date.UTC(2024, 11, 7);
    expect(angle(position(get("earth"), t).lon, position(get("jupiter"), t).lon)).toBeLessThan(3);
  });
  it("has Earth nearest the Sun in early January and farthest in early July", () => {
    const peri = position(get("earth"), Date.UTC(2026, 0, 3)).r;
    const aph = position(get("earth"), Date.UTC(2026, 6, 6)).r;
    expect(peri).toBeCloseTo(0.983, 2);
    expect(aph).toBeCloseTo(1.017, 2);
  });
  it("gives sensible periods and light times", () => {
    expect(periodDays(get("earth"))).toBeCloseTo(365.25, 0);
    expect(periodDays(get("mars"))).toBeCloseTo(687, 0);
    expect(lightMinutes(1)).toBeCloseTo(8.317, 2);
    expect(distanceAU(get("earth"), get("mars"), Date.UTC(2025, 0, 12))).toBeLessThan(0.65);
  });
});
