import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reserveWisdawnId } from "@/lib/server/wisdawn-id";

const req = () => new Request("https://x/api/password", { headers: { authorization: "Bearer user-token" } });
type Route = (url: string, init?: RequestInit) => Response | undefined;
let routes: Route[] = [];
const calls: { url: string; body?: string; auth?: string }[] = [];
const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { "content-type": "application/json" } });

beforeEach(() => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_test";
  routes = [];
  calls.length = 0;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    calls.push({ url, body: init?.body as string | undefined, auth: (init?.headers as Record<string, string> | undefined)?.authorization });
    for (const r of routes) {
      const res = r(url, init);
      if (res) return res;
    }
    return json([]);
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("reserveWisdawnId", () => {
  it("reserves the ID this device shows, as the user", async () => {
    routes.push((u) => (u.includes("/rpc/assign_wisdawn_id") ? json("tameem.brightfox") : undefined));
    const r = await reserveWisdawnId(req(), "u1", "Tameem", "@Tameem.BrightFox");
    expect(r).toEqual({ id: "tameem.brightfox" });
    const rpc = calls.find((c) => c.url.includes("/rpc/"))!;
    expect(JSON.parse(rpc.body!)).toEqual({ display: "Tameem", wanted: "tameem.brightfox" });
    expect(rpc.auth).toBe("Bearer user-token");
  });

  it("refuses an ID another account already holds, and sends the person to sign in", async () => {
    routes.push((u) => (u.includes("profiles?handle=eq.tameem.brightfox") ? json([{ id: "someone-else" }]) : undefined));
    const r = await reserveWisdawnId(req(), "u1", "Tameem", "tameem.brightfox");
    expect(r).toMatchObject({ status: 409, code: "id-taken" });
    expect(calls.some((c) => c.url.includes("/rpc/"))).toBe(false);
  });

  it("refuses a reserved ID that nobody holds yet", async () => {
    routes.push((u) => (u.includes("reserved_handles?handle=eq.wisdawn.founder") ? json([{ handle: "wisdawn.founder" }]) : undefined));
    const r = await reserveWisdawnId(req(), "u1", "Wisdawn", "wisdawn.founder");
    expect(r).toMatchObject({ status: 409, code: "id-reserved" });
  });

  it("makes the name from the ID when setup never saved one", async () => {
    routes.push((u) => (u.includes("/rpc/assign_wisdawn_id") ? json("tameem.brightfox") : undefined));
    await reserveWisdawnId(req(), "u1", "", "tameem.brightfox");
    expect(JSON.parse(calls.find((c) => c.url.includes("/rpc/"))!.body!).display).toBe("Tameem");
  });

  it("asks for a name when there is neither a name nor an ID", async () => {
    const r = await reserveWisdawnId(req(), "u1", "Learner", "");
    expect(r).toMatchObject({ status: 400, code: "no-name" });
  });

  it("falls back to the older one-argument database function", async () => {
    let n = 0;
    routes.push((u) => (u.includes("/rpc/assign_wisdawn_id") ? (n++ === 0 ? json({ message: "Could not find the function" }, 404) : json("tameem.brightfox")) : undefined));
    const r = await reserveWisdawnId(req(), "u1", "Tameem", "tameem.brightfox");
    expect(r).toEqual({ id: "tameem.brightfox" });
    expect(JSON.parse(calls.filter((c) => c.url.includes("/rpc/"))[1].body!)).toEqual({ display: "Tameem" });
  });

  it("explains a database that is missing the update", async () => {
    routes.push((u) => (u.includes("/rpc/assign_wisdawn_id") ? json({ message: "function public.assign_wisdawn_id does not exist" }, 400) : undefined));
    const r = await reserveWisdawnId(req(), "u1", "Tameem", "");
    expect(r).toMatchObject({ status: 503, code: "db" });
  });

  it("says the cloud didn't answer when it can't be reached", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new Error("offline");
    });
    const r = await reserveWisdawnId(req(), "u1", "Tameem", "tameem.brightfox");
    expect(r).toMatchObject({ status: 502, code: "cloud" });
  });
});
