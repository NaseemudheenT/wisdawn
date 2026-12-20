/**
 * Chess sets, shared by the 2D and 3D boards (kept apart so the menus load without three.js).
 * A set is a board and its matching pieces; pieces can also be mixed with any board.
 */
export type BoardTheme =
  "wood" | "glass" | "marble" | "minimal" | "metal" | "neon" | "royal";
export type PieceSet =
  "classic" | "glass" | "gold" | "matte" | "neon" | "wood" | "marble" | "royal";

export const boardThemes: {
  id: BoardTheme;
  name: string;
  swatch: [string, string];
  pieces: PieceSet;
}[] = [
  {
    id: "wood",
    name: "Classic Wooden",
    swatch: ["#e3c79a", "#6e3f22"],
    pieces: "classic",
  },
  {
    id: "glass",
    name: "Glass Premium",
    swatch: ["#d9eef3", "#3a4650"],
    pieces: "glass",
  },
  {
    id: "marble",
    name: "Marble Luxury",
    swatch: ["#f2f0eb", "#1e2125"],
    pieces: "gold",
  },
  {
    id: "minimal",
    name: "Modern Minimalist",
    swatch: ["#8d9097", "#2c2e33"],
    pieces: "matte",
  },
  {
    id: "metal",
    name: "Metal Premium",
    swatch: ["#d9aa45", "#111113"],
    pieces: "gold",
  },
  {
    id: "neon",
    name: "Futuristic Neon",
    swatch: ["#0a1a33", "#33bbff"],
    pieces: "neon",
  },
  {
    id: "royal",
    name: "Wisdawn Crown",
    swatch: ["#f1e8d6", "#23306e"],
    pieces: "royal",
  },
];

export const pieceSets: {
  id: PieceSet;
  name: string;
  swatch: [string, string];
}[] = [
  { id: "classic", name: "Ivory & ebony", swatch: ["#efe4cc", "#111113"] },
  { id: "glass", name: "Glass", swatch: ["#e9f6fb", "#2a2f36"] },
  { id: "gold", name: "Gold & black", swatch: ["#e3b04b", "#0c0c0e"] },
  { id: "matte", name: "Matte", swatch: ["#ececea", "#1b1b1e"] },
  { id: "neon", name: "Neon", swatch: ["#bfe8ff", "#0e2342"] },
  { id: "wood", name: "Wood", swatch: ["#e0b87e", "#3b2014"] },
  { id: "marble", name: "Marble", swatch: ["#f2f0ea", "#23272b"] },
  { id: "royal", name: "Royal pearl", swatch: ["#f7f2e8", "#15151d"] },
];

export const DEFAULT_BOARD: BoardTheme = "wood";
export const DEFAULT_PIECES: PieceSet = "classic";
export const isBoardTheme = (v: string | null): v is BoardTheme =>
  boardThemes.some((t) => t.id === v);
export const isPieceSet = (v: string | null): v is PieceSet =>
  pieceSets.some((t) => t.id === v);
export const matchingPieces = (b: BoardTheme) =>
  boardThemes.find((t) => t.id === b)?.pieces ?? DEFAULT_PIECES;
