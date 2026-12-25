import { describe, expect, it } from "vitest";
import { creationOptionsForTest } from "@/lib/passkey-account";

const server = {
  challenge: "Y2hhbGxlbmdl",
  rp: { id: "wisdawn-mu.vercel.app", name: "Wisdawn" },
  user: { id: "dXNlci1jb2Rl", name: "3f2c-uuid", displayName: "" },
  pubKeyCredParams: [{ type: "public-key", alg: -7 }],
};

describe("passkeys carry the Wisdawn ID", () => {
  it("names the passkey with the Wisdawn ID and the person's name", () => {
    const o = creationOptionsForTest(server, "passkey", { id: "tameem.vividspark", name: "Tameem" });
    expect(o.user.name).toBe("tameem.vividspark");
    expect(o.user.displayName).toBe("Tameem (tameem.vividspark)");
  });
  it("keeps the key bound to the account's own code", () => {
    const o = creationOptionsForTest(server, "face", { id: "tameem.vividspark", name: "Tameem" });
    expect(new TextDecoder().decode(o.user.id as Uint8Array)).toBe("user-code");
    expect(o.authenticatorSelection?.authenticatorAttachment).toBe("platform");
  });
  it("uses the founder ID for the founder", () => {
    const o = creationOptionsForTest(server, "passkey", { id: "wisdawn.founder", name: "Wisdawn" });
    expect(o.user.name).toBe("wisdawn.founder");
  });
});
