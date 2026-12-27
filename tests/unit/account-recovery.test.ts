import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), connection: async () => undefined }));

import { newRecoveryCode, normalizeRecovery, oneTimeSignIn, redeemRecoveryCode } from "@/lib/server/account-recovery";

/** The Wisdawn cloud (Supabase admin API) is mocked: nothing real is called. */
const UID = "11111111-2222-3333-4444-555555555555";
let stored: string | null = null;
const puts: unknown[] = [];

beforeEach(() => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_test";
  stored = null;
  puts.length = 0;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input);
    const method = init.method ?? "GET";
    if (url.includes(`/auth/v1/admin/users/${UID}`) && method === "PUT") {
      const b = JSON.parse(String(init.body)) as { app_metadata?: { recovery_hash?: string | null } };
      puts.push(b);
      if (b.app_metadata && "recovery_hash" in b.app_metadata) stored = b.app_metadata.recovery_hash ?? null;
      return Response.json({ id: UID });
    }
    if (url.includes(`/auth/v1/admin/users/${UID}`)) return Response.json({ id: UID, app_metadata: { recovery_hash: stored } });
    if (url.includes("/auth/v1/admin/generate_link")) return Response.json({ properties: { email_otp: "482913", hashed_token: "hash-abc" } });
    if (url.includes("/rest/v1/profiles")) return Response.json([{ id: UID, handle: "tameem.calmlynx" }]);
    return new Response("{}", { status: 404 });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

describe("account recovery", () => {
  it("stores only a hash of the recovery code, and the code works exactly once", async () => {
    const code = await newRecoveryCode(UID);
    expect(code).toMatch(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){4}$/);
    expect(JSON.stringify(puts)).not.toContain(code!);
    expect(stored).toMatch(/^[0-9a-f]{64}$/);
    expect(await redeemRecoveryCode(UID, "AAAA-BBBB-CCCC-DDDD-EEEE")).toBe(false);
    expect(await redeemRecoveryCode(UID, code!.toLowerCase().replace(/-/g, " "))).toBe(true);
    expect(stored).toBeNull();
    expect(await redeemRecoveryCode(UID, code!)).toBe(false);
    expect(normalizeRecovery("ab-cd ef")).toBe("ABCDEF");
  });

  it("makes a one-time sign-in without sending any email", async () => {
    const t = await oneTimeSignIn(UID, "tameem.calmlynx");
    expect(t).toEqual({ code: "482913", token: "hash-abc" });
    expect(puts[0]).toEqual({ email: "tameem.calmlynx@wisdawn-mu.vercel.app", email_confirm: true });
  });

  it("the routes refuse strangers and give one answer for every wrong code", async () => {
    const { POST: recover } = await import("@/app/api/account/recover/route");
    const { POST: device } = await import("@/app/api/account/device-code/route");
    const { POST: owner } = await import("@/app/api/account/owner-signin-code/route");
    const ask = (body: object, ip: string) => recover(new Request("http://x/api/account/recover", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));
    const a = await ask({ id: "tameem.calmlynx", code: "AAAA-BBBB-CCCC-DDDD-EEEE" }, "10.0.0.1");
    const b = await ask({ id: "nobody.here", code: "AAAA-BBBB-CCCC-DDDD-EEEE" }, "10.0.0.1");
    expect(a.status).toBe(400);
    expect(await a.json()).toEqual(await b.json());
    const code = await newRecoveryCode(UID);
    const ok = await ask({ id: "tameem.calmlynx", code }, "10.0.0.2");
    expect(await ok.json()).toEqual({ token: "hash-abc" });
    for (let i = 0; i < 5; i++) await ask({ id: "x.y", code: "z" }, "10.0.0.3");
    expect((await ask({ id: "x.y", code: "z" }, "10.0.0.3")).status).toBe(429);
    expect((await device(new Request("http://x/api/account/device-code", { method: "POST" }))).status).toBe(401);
    expect((await owner(new Request("http://x/api/account/owner-signin-code", { method: "POST", body: JSON.stringify({ id: "tameem.calmlynx" }) }))).status).toBe(403);
  });
});
