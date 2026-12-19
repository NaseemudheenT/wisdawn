import { describe, expect, it } from "vitest";
import { compile } from "@/lib/board/expr";

describe("graph expressions", () => {
  it("handles order of operations and powers", () => {
    expect(compile("2+3*4")(0)).toBe(14);
    expect(compile("2^3^2")(0)).toBe(512);
    expect(compile("-x^2")(3)).toBe(-9);
    expect(compile("(x+1)(x-1)")(3)).toBe(8);
  });
  it("supports implicit multiplication, constants and functions", () => {
    expect(compile("y = 2x + 1")(4)).toBe(9);
    expect(compile("sin(pi/2)")(0)).toBeCloseTo(1);
    expect(compile("sqrt(x)")(16)).toBe(4);
    expect(compile("3sin(x)")(Math.PI / 2)).toBeCloseTo(3);
    expect(compile("x²")(5)).toBe(25);
    expect(compile("ln(e)")(0)).toBeCloseTo(1);
  });
  it("refuses anything that isn't maths", () => {
    expect(() => compile("alert(1)")).toThrow();
    expect(() => compile("(x+1")).toThrow();
    expect(() => compile("window")).toThrow();
  });
});
