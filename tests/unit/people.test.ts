import { describe, expect, it, vi } from "vitest";

const rows: Record<string, unknown[]> = {};
const calls: string[] = [];
vi.mock("@/lib/server/supabase-admin", () => ({
  adminReady: () => true,
  userFrom: async () => ({ id: "00000000-0000-0000-0000-000000000001" }),
  admin: async (path: string) => {
    calls.push(path);
    const table = path.split("?")[0];
    let out = rows[table] ?? [];
    if (table === "profiles" && path.includes("id=eq.")) out = out.filter((r) => path.includes(`id=eq.${(r as { id: string }).id}`));
    else if (table === "profiles") out = out.filter((r) => path.includes(`age_band=eq.${(r as { age_band: string }).age_band}`) && !path.includes(`id=neq.${(r as { id: string }).id}`));
    return new Response(JSON.stringify(out), { status: 200 });
  },
}));

const me = "00000000-0000-0000-0000-000000000001";
const p = (id: number, name: string, band: string, country = "India") => ({ id: `00000000-0000-0000-0000-00000000000${id}`, handle: `${name.toLowerCase()}.word`, display_name: name, look: null, level: null, country, wis_number: null, age_band: band, discoverable: true });

describe("people you might know", () => {
  it("suggests only real learners of your own age circle, nearest first, never friends or suspended accounts", async () => {
    const { suggestionsFor, sameCircle, notReal } = await import("@/lib/server/people");
    rows.profiles = [{ ...p(1, "Me", "teen"), id: me }, p(2, "Kenji", "teen", "Japan"), p(3, "Asha", "teen"), p(4, "Learner", "teen"), p(5, "Ravi", "teen"), p(6, "Adult", "adult"), p(7, "Sam", "teen")];
    rows.friendships = [{ requester: me, addressee: p(5, "", "").id }];
    rows.account_suspensions = [{ user_id: p(7, "", "").id, until: null }];
    const out = await suggestionsFor(me);
    expect(out.map((x) => x.display_name)).toEqual(["Asha", "Kenji"]);
    expect(sameCircle("child", "teen")).toBe(true);
    expect(sameCircle("teen", "adult")).toBe(false);
    expect(notReal("Learner")).toBe(true);
    expect(notReal("Aisha")).toBe(false);
  });

  it("gives young children no suggestions from strangers", async () => {
    const { suggestionsFor } = await import("@/lib/server/people");
    rows.profiles = [{ ...p(1, "Me", "child"), id: me }, p(2, "Kid", "child")];
    expect(await suggestionsFor(me)).toEqual([]);
  });
});

describe("the owner's live view", () => {
  it("names the device from the browser in plain words", async () => {
    const { deviceOf } = await import("@/lib/server/people");
    expect(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")).toBe("iPad · Safari");
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")).toBe("Windows · Chrome");
    expect(deviceOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0")).toBe("Mac · Edge");
  });
});

describe("finding people in WisTalk", () => {
  it("finds by exact Wisdawn number or ID, and teens and adults also by name, always in their own age circle", async () => {
    const { findPeopleFor } = await import("@/lib/server/people");
    const search = async (band: string | null, q: string) => {
      rows.profiles = [{ ...p(1, "Me", band ?? "adult"), id: me, age_band: band }];
      calls.length = 0;
      await findPeopleFor(me, q);
      return calls.find((c) => c.startsWith("profiles?select=") && c.includes("discoverable=is.true")) ?? "";
    };
    expect(await search("teen", "12345 67890")).toContain("wis_number=eq.1234567890");
    expect(await search("teen", "12345 67890")).toContain("age_band=eq.teen");
    expect(await search("adult", "@Riya.SilverLark")).toContain("handle=eq.riya.silverlark");
    const byName = await search(null, "Riya");
    expect(byName).toContain("display_name.ilike.*riya*");
    expect(byName).toContain("or=(age_band.eq.adult,age_band.is.null)");
    // Young children only find other young children, and only by exact ID or number.
    expect(await search("child", "Riya")).toBe("");
    expect(await search("child", "riya.silverlark")).toContain("age_band=eq.child");
  });
});
