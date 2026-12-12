/** Board and piece styles for the 3D board (kept apart so the menus load without three.js). */
export type BoardTheme = "wood" | "marble" | "metal" | "royal" | "midnight";
export type PieceSet = "wood" | "marble" | "metal" | "glass" | "royal";

export const boardThemes: {
  id: BoardTheme;
  name: string;
  swatch: [string, string];
}[] = [
  { id: "wood", name: "Wood", swatch: ["#e2c28f", "#6e4024"] },
  { id: "marble", name: "Marble", swatch: ["#eeece6", "#2f3a3a"] },
  { id: "metal", name: "Metal", swatch: ["#c9cdd3", "#4a4f58"] },
  { id: "royal", name: "Royal", swatch: ["#f1e8d6", "#23306e"] },
  { id: "midnight", name: "Midnight glow", swatch: ["#1c2350", "#070a1e"] },
];

export const pieceSets: {
  id: PieceSet;
  name: string;
  swatch: [string, string];
}[] = [
  { id: "wood", name: "Wood", swatch: ["#e7c48e", "#3b2014"] },
  { id: "marble", name: "Marble", swatch: ["#f2f0ea", "#23272b"] },
  { id: "metal", name: "Metal", swatch: ["#d9dde3", "#7a5a32"] },
  { id: "glass", name: "Glass", swatch: ["#e9f4ff", "#5a6c8f"] },
  { id: "royal", name: "Royal", swatch: ["#f7f2e8", "#15151d"] },
];

export const DEFAULT_BOARD: BoardTheme = "wood";
export const DEFAULT_PIECES: PieceSet = "wood";
export const isBoardTheme = (v: string | null): v is BoardTheme =>
  boardThemes.some((t) => t.id === v);
export const isPieceSet = (v: string | null): v is PieceSet =>
  pieceSets.some((t) => t.id === v);
