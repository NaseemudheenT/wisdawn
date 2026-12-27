import { beforeEach, describe, expect, it } from "vitest";
import { makeWisdawnId } from "@/lib/wisdawn-id";

// A browser-like store for the account helpers.
const store: Record<string, string> = {};
const session: Record<string, string> = {};
const fake = (m: Record<string, string>) => ({
  getItem: (k: string) => m[k] ?? null,
  setItem: (k: string, v: string) => void (m[k] = String(v)),
  removeItem: (k: string) => void delete m[k],
  key: (i: number) => Object.keys(m)[i] ?? null,
  get length() {
    return Object.keys(m).length;
  },
});
Object.assign(globalThis, { localStorage: fake(store), sessionStorage: fake(session) });

const learner = (name: string, xp = 0) => JSON.stringify({ xp, profile: { name } });

describe("signing in to a Wisdawn account on a device", () => {
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k];
    for (const k of Object.keys(session)) delete session[k];
  });

  it("uses a fresh device's empty account for the signed-in Wisdawn ID", async () => {
    const { adoptCloudAccount, ensureAccounts, currentAccountId } = await import("@/lib/accounts");
    const first = ensureAccounts()[0].id;
    const handle = makeWisdawnId("Aisha", new Set());
    const id = adoptCloudAccount(handle, "Aisha");
    expect(id).toBe(first);
    expect(currentAccountId()).toBe(first);
    const a = ensureAccounts().find((x) => x.id === id)!;
    expect(a.handle).toBe(handle);
    expect(a.name).toBe("Aisha");
    expect(a.idReserved).toBe(true);
  });

  it("keeps someone else's account on the device and opens a new one for the signed-in person", async () => {
    const { adoptCloudAccount, ensureAccounts, currentAccountId } = await import("@/lib/accounts");
    store["wisdawn-learner"] = learner("Rahul", 900);
    const rahul = ensureAccounts()[0].id;
    const id = adoptCloudAccount(makeWisdawnId("Aisha", new Set()), "Aisha");
    expect(id).not.toBe(rahul);
    expect(currentAccountId()).toBe(id);
    expect(store["wisdawn-learner"]).toBeUndefined();
    expect(JSON.parse(Object.entries(store).find(([k]) => k.includes(rahul) && k !== "wisdawn-account-current")?.[1] ?? "{}").profile?.name).toBe("Rahul");
    expect(ensureAccounts()).toHaveLength(2);
  });

  it("switches to the account this device already holds for that Wisdawn ID", async () => {
    const { adoptCloudAccount, ensureAccounts } = await import("@/lib/accounts");
    store["wisdawn-learner"] = learner("Rahul", 900);
    ensureAccounts();
    const handle = makeWisdawnId("Aisha", new Set());
    const a1 = adoptCloudAccount(handle, "Aisha");
    store["wisdawn-learner"] = learner("Aisha", 50);
    const a2 = adoptCloudAccount(handle, "Aisha");
    expect(a2).toBe(a1);
    expect(ensureAccounts()).toHaveLength(2);
  });
});

describe("opening Wisdawn on the device after setup", () => {
  it("opens freely, and stays locked only after the learner chooses Lock now, until unlocked", async () => {
    const { ensureAccounts, currentAccountId, isUnlocked, isLocked, lockNow } = await import("@/lib/accounts");
    for (const k of Object.keys(store)) delete store[k];
    for (const k of Object.keys(session)) delete session[k];
    ensureAccounts();
    const id = currentAccountId();
    expect(isUnlocked(id)).toBe(true);
    lockNow();
    expect(isLocked(id)).toBe(true);
    // A new visit (a new browser session) is still locked until Face ID or the passkey unlocks it.
    for (const k of Object.keys(session)) delete session[k];
    expect(isLocked(id)).toBe(true);
  });
});
