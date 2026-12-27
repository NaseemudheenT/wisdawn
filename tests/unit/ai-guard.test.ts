import { describe, expect, it } from "vitest";
import { guardAI, guardStats } from "@/lib/server/rate-limit";

const req = (h: Record<string, string> = {}) => new Request("https://wisdawn-mu.vercel.app/api/assistant", { method: "POST", headers: { host: "wisdawn-mu.vercel.app", "x-forwarded-for": h.ip ?? "1.1.1.1", ...h } });

describe("AI route guard", () => {
  it("lets Wisdawn's own pages through", () => {
    expect(guardAI(req({ origin: "https://wisdawn-mu.vercel.app", ip: "2.2.2.2" }), "t1", { perMinute: 5, perDay: 50, maxBytes: 1000 })).toBeNull();
  });
  it("turns away calls from other websites", () => {
    const r = guardAI(req({ origin: "https://evil.example", ip: "3.3.3.3" }), "t2", { perMinute: 5, perDay: 50, maxBytes: 1000 });
    expect(r?.status).toBe(403);
  });
  it("refuses a body that is too large before it is read", () => {
    const r = guardAI(req({ "content-length": "5000", ip: "4.4.4.4" }), "t3", { perMinute: 5, perDay: 50, maxBytes: 1000 });
    expect(r?.status).toBe(413);
  });
  it("limits each visitor per minute and per day", () => {
    const o = { perMinute: 2, perDay: 3, maxBytes: 1000 };
    expect(guardAI(req({ ip: "5.5.5.5" }), "t4", o)).toBeNull();
    expect(guardAI(req({ ip: "5.5.5.5" }), "t4", o)).toBeNull();
    expect(guardAI(req({ ip: "5.5.5.5" }), "t4", o)?.status).toBe(429);
    expect(guardAI(req({ ip: "6.6.6.6" }), "t4", o)).toBeNull();
  });
  it("counts refusals for the owner, without addresses", () => {
    const s = guardStats();
    expect(s.refused.origin).toBeGreaterThan(0);
    expect(JSON.stringify(s)).not.toMatch(/\d+\.\d+\.\d+\.\d+/);
  });
});
