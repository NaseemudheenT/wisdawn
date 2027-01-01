/** Sample lines for the WIS design preview page only (/wis/states). Never shown as a real conversation. */
export type BuddyLine = { from: "wis" | "me"; text: string };

export const BUDDY_DEMO: BuddyLine[] = [
  { from: "me", text: "Explain photosynthesis simply" },
  { from: "wis", text: "Plants catch sunlight with their leaves and use it to turn water and air into sugar, their food. The oxygen we breathe is what is left over." },
  { from: "me", text: "Quiz me on it" },
];

