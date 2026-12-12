/** Board and piece styles for the royal 3D board (kept apart so the menus load without three.js). */
export type BoardTheme = "royal" | "walnut" | "emerald" | "midnight";
export type PieceSet = "pearl" | "gold" | "crystal";
export const boardThemes: {
  id: BoardTheme;
  name: string;
  swatch: [string, string];
}[] = [
  { id: "royal", name: "Royal marble", swatch: ["#f1e8d6", "#23306e"] },
  { id: "walnut", name: "Walnut", swatch: ["#e8c99a", "#6b3f22"] },
  { id: "emerald", name: "Emerald", swatch: ["#f3ecd6", "#0f5a45"] },
  { id: "midnight", name: "Midnight glow", swatch: ["#1c2350", "#070a1e"] },
];
export const pieceSets: {
  id: PieceSet;
  name: string;
  swatch: [string, string];
}[] = [
  { id: "pearl", name: "Pearl and onyx", swatch: ["#f7f2e8", "#15151d"] },
  { id: "gold", name: "Gold and silver", swatch: ["#e6b840", "#c9ced8"] },
  { id: "crystal", name: "Crystal", swatch: ["#cfe6ff", "#ffb8d0"] },
];
