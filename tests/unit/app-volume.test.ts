import { describe, expect, it } from "vitest";
import { volumeCommand } from "@/lib/app-volume";
import { understand } from "@/lib/wis-intents";

describe("Wis and the volume", () => {
  it("understands turning the volume down, up, muting and setting a level", () => {
    expect(volumeCommand("reduce the volume")?.kind).toBe("down");
    expect(volumeCommand("turn the sound down please")?.kind).toBe("down");
    expect(volumeCommand("it's too loud")?.kind).toBe("down");
    expect(volumeCommand("make it louder")?.kind).toBe("up");
    expect(volumeCommand("increase volume")?.kind).toBe("up");
    expect(volumeCommand("mute")?.kind).toBe("mute");
    expect(volumeCommand("unmute")?.kind).toBe("unmute");
    expect(volumeCommand("set the volume to 40 percent")).toEqual({ kind: "set", value: 0.4 });
    expect(volumeCommand("volume 70")).toEqual({ kind: "set", value: 0.7 });
    expect(volumeCommand("what is photosynthesis")).toBeNull();
  });
  it("turns a spoken request into a volume action", () => {
    expect(understand("Wis, reduce the volume")).toMatchObject({ kind: "volume", to: "down" });
    expect(understand("mute the sound")).toMatchObject({ kind: "volume", to: "mute" });
  });
});
