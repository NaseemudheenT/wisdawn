import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verified } from "@/lib/server/stripe-signature";

const secret = "whsec_test_only";
const body = '{"type":"checkout.session.completed"}';
const sign = (t: number, b = body) => `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${b}`).digest("hex")}`;

describe("Stripe webhook signature", () => {
  const now = 1_800_000_000_000;
  const t = now / 1000;
  it("accepts a fresh, correctly signed message", () => expect(verified(body, sign(t), secret, now)).toBe(true));
  it("refuses a changed body, a wrong secret, an old message or no signature", () => {
    expect(verified(body.replace("completed", "x"), sign(t), secret, now)).toBe(false);
    expect(verified(body, sign(t), "whsec_other", now)).toBe(false);
    expect(verified(body, sign(t - 600), secret, now)).toBe(false);
    expect(verified(body, null, secret, now)).toBe(false);
  });
});
