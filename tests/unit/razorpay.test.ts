import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import { amountFor, checkoutSignatureOk, razorpayPlans, razorpayReady, webhookSignatureOk } from "@/lib/server/razorpay";

const NAMES = ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET", "RAZORPAY_AMOUNT_MONTHLY", "RAZORPAY_AMOUNT_YEARLY", "SUPABASE_SERVICE_ROLE_KEY"];
afterEach(() => NAMES.forEach((n) => delete process.env[n]));

describe("Razorpay", () => {
  it("accepts only Razorpay's real checkout signature", () => {
    const sig = createHmac("sha256", "test_secret").update("order_1|pay_1").digest("hex");
    expect(checkoutSignatureOk("order_1", "pay_1", sig, "test_secret")).toBe(true);
    expect(checkoutSignatureOk("order_1", "pay_2", sig, "test_secret")).toBe(false);
    expect(checkoutSignatureOk("order_1", "pay_1", "0".repeat(64), "test_secret")).toBe(false);
    expect(checkoutSignatureOk("order_1", "pay_1", sig, "")).toBe(false);
  });
  it("accepts only webhooks signed with the webhook secret", () => {
    const body = '{"event":"payment.captured"}';
    const sig = createHmac("sha256", "whsec").update(body).digest("hex");
    expect(webhookSignatureOk(body, sig, "whsec")).toBe(true);
    expect(webhookSignatureOk(body + " ", sig, "whsec")).toBe(false);
    expect(webhookSignatureOk(body, sig, "")).toBe(false);
  });
  it("uses only the owner's prices, in paise, and stays closed without keys", () => {
    process.env.RAZORPAY_AMOUNT_MONTHLY = "19900";
    process.env.RAZORPAY_AMOUNT_YEARLY = "abc";
    expect(amountFor("monthly")).toBe(19900);
    expect(amountFor("yearly")).toBe(0);
    expect(amountFor("lifetime")).toBe(0);
    expect(razorpayReady()).toBe(false);
    expect(razorpayPlans().monthly).toBe(false);
    Object.assign(process.env, { RAZORPAY_KEY_ID: "rzp_test_x", RAZORPAY_KEY_SECRET: "s", SUPABASE_SERVICE_ROLE_KEY: "k" });
    expect(razorpayReady()).toBe(true);
    expect(razorpayPlans()).toMatchObject({ monthly: true, yearly: false });
  });
});
