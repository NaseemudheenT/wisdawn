import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/server/stripe-signature", () => ({ verified: () => true }));
const { POST } = await import("@/app/api/one/webhook/route");

const calls: { url: string; method: string; body?: string; prefer?: string }[] = [];
let reply: (url: string, method: string) => Response = () => new Response("[]", { status: 201 });
const event = (type: string, object: Record<string, unknown>) => new Request("https://x/api/one/webhook", { method: "POST", body: JSON.stringify({ type, data: { object } }), headers: { "stripe-signature": "t=1,v1=x" } });

beforeEach(() => {
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_test";
  calls.length = 0;
  reply = () => new Response("[]", { status: 201 });
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    calls.push({ url, method, body: init?.body as string | undefined, prefer: (init?.headers as Record<string, string>)?.prefer });
    return reply(url, method);
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("Stripe webhook", () => {
  it("records a new membership once (an upsert, so a repeated event changes nothing)", async () => {
    const r = await POST(event("checkout.session.completed", { subscription: "sub_1", customer: "cus_1", metadata: { plan: "yearly", user: "u1" } }));
    expect(r.status).toBe(200);
    expect(calls[0].url).toContain("royal_customers?on_conflict=stripe_subscription");
    expect(calls[0].prefer).toBe("resolution=merge-duplicates");
    expect(JSON.parse(calls[0].body!)).toMatchObject({ user_id: "u1", plan: "yearly", status: "active" });
  });

  it("answers 500 when the database write fails, so Stripe sends the event again", async () => {
    reply = () => new Response("{}", { status: 500 });
    const r = await POST(event("checkout.session.completed", { subscription: "sub_1", metadata: { user: "u1" } }));
    expect(r.status).toBe(500);
  });

  it("answers 500 when the database can't be reached", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new Error("offline");
    });
    const r = await POST(event("invoice.paid", { id: "in_1", amount_paid: 999, currency: "usd", subscription_details: { metadata: { user: "u1", plan: "monthly" } } }));
    expect(r.status).toBe(500);
  });

  it("rejects a malformed event safely", async () => {
    const bad = new Request("https://x/api/one/webhook", { method: "POST", body: "{not json", headers: { "stripe-signature": "t=1,v1=x" } });
    expect((await POST(bad)).status).toBe(400);
    expect((await POST(new Request("https://x", { method: "POST", body: JSON.stringify({ type: "invoice.paid" }) }))).status).toBe(400);
  });

  it("records a membership from the subscription when its update arrives before the checkout event", async () => {
    reply = (url, method) => (method === "PATCH" ? new Response("[]", { status: 200 }) : new Response("[]", { status: 201 }));
    const r = await POST(event("customer.subscription.updated", { id: "sub_9", status: "active", metadata: { user: "u9", plan: "monthly" } }));
    expect(r.status).toBe(200);
    expect(calls.map((c) => c.method)).toEqual(["PATCH", "POST"]);
    expect(JSON.parse(calls[1].body!)).toMatchObject({ user_id: "u9", stripe_subscription: "sub_9" });
  });

  it("acknowledges subscriptions that aren't Wisdawn's without retrying forever", async () => {
    reply = () => new Response("[]", { status: 200 });
    const r = await POST(event("customer.subscription.deleted", { id: "sub_other" }));
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ skipped: "not a Wisdawn subscription" });
  });

  it("writes each receipt once, keyed by the invoice", async () => {
    const r = await POST(event("invoice.paid", { id: "in_1", amount_paid: 999, currency: "usd", subscription_details: { metadata: { user: "u1", plan: "monthly" } } }));
    expect(r.status).toBe(200);
    expect(calls[0].url).toContain("payment_receipts?on_conflict=id");
    expect(calls[0].prefer).toBe("resolution=merge-duplicates");
    expect(JSON.parse(calls[0].body!)).toMatchObject({ id: "in_1", user_id: "u1", currency: "USD", amount_cents: 999 });
  });
});
