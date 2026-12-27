import { describe, expect, it } from "vitest";
import { gatherReactions, type ChatMessage } from "@/lib/chat";

const msg = (id: string, sender: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  room: "d:a:b",
  sender,
  kind: "text",
  created_at: "2026-12-27T20:00:00Z",
  text: `hello ${id}`,
  ...extra,
});

describe("chat reactions and replies", () => {
  it("puts each person's latest reaction on the message and hides the reaction rows", () => {
    const { shown, reactions } = gatherReactions([
      msg("1", "a"),
      msg("2", "b", { text: "", react: { to: "1", r: "heart" } }),
      msg("3", "b", { text: "", react: { to: "1", r: "laugh" } }),
      msg("4", "a", { text: "", react: { to: "1", r: "thumbs" } }),
    ]);
    expect(shown.map((m) => m.id)).toEqual(["1"]);
    expect(reactions.get("1")?.get("b")).toBe("laugh");
    expect(reactions.get("1")?.get("a")).toBe("thumbs");
  });

  it("takes a reaction back when it is sent again as null", () => {
    const { reactions } = gatherReactions([msg("1", "a"), msg("2", "b", { text: "", react: { to: "1", r: "wow" } }), msg("3", "b", { text: "", react: { to: "1", r: null } })]);
    expect(reactions.get("1")?.size).toBe(0);
  });

  it("keeps replies, files and locked messages, and leaves out empty texts", () => {
    const { shown } = gatherReactions([
      msg("1", "a"),
      msg("2", "b", { re: { id: "1", by: "Asha", text: "hello 1" } }),
      msg("3", "b", { text: "" }),
      msg("4", "b", { text: "", locked: true }),
    ]);
    expect(shown.map((m) => m.id)).toEqual(["1", "2", "4"]);
    expect(shown[1].re?.by).toBe("Asha");
  });
});
