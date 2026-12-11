/**
 * Token reference for documentation. The source of truth is src/app/globals.css;
 * scripts/check-tokens.mjs checks the solid hex values here against it.
 */
export const colorTokens: { group: string; tokens: { name: string; light: string; dark: string; use: string }[] }[] = [
  {
    group: "Surfaces",
    tokens: [
      { name: "canvas", light: "#eef3ff", dark: "#070920", use: "Page background, under the nebula glow and stars" },
      { name: "surface", light: "rgb(255 255 255 / 0.82)", dark: "rgb(26 27 78 / 0.5)", use: "Glass cards and panels" },
      { name: "elevated", light: "#ffffff", dark: "#15173f", use: "Dialogs, toasts, popovers (solid)" },
      { name: "subtle", light: "#e8eefb", dark: "rgb(255 255 255 / 0.05)", use: "Quiet fills, hovers, inputs" },
      { name: "line", light: "#d6def1", dark: "rgb(150 134 255 / 0.2)", use: "Glowing glass borders" },
      { name: "line-strong", light: "#b5c0de", dark: "rgb(170 156 255 / 0.38)", use: "Emphasis borders" },
    ],
  },
  {
    group: "Text",
    tokens: [
      { name: "fg", light: "#14123d", dark: "#f5f4ff", use: "Primary text" },
      { name: "fg-2", light: "#48457a", dark: "#c3bfee", use: "Secondary text" },
      { name: "fg-3", light: "#5f5c90", dark: "#9c98d2", use: "Tertiary text, meta" },
    ],
  },
  {
    group: "Brand",
    tokens: [
      { name: "brand", light: "#7146ff → #3b6df0", dark: "#7a4bff → #3c6cf2", use: "Gradient for primary buttons, active nav, key banners" },
      { name: "ink", light: "#4b3ae0", dark: "#a99bff", use: "Links, icons, focus ring (text-safe violet)" },
      { name: "cyan", light: "#3cc8ff → #5a8bff", dark: "#36c6ff → #5b86ff", use: "Resume and secondary highlights" },
      { name: "gold", light: "#ffd65a → #ffad2f", dark: "#ffd65a → #ffa62b", use: "XP, rewards, crowns, current level" },
    ],
  },
  {
    group: "Feedback and engagement",
    tokens: [
      { name: "ok", light: "#087a4e", dark: "#45e3a2", use: "Correct, complete" },
      { name: "bad", light: "#c02a3a", dark: "#ff7d93", use: "Incorrect, errors" },
      { name: "warn", light: "#9a5b00", dark: "#ffc15a", use: "Warnings, retries" },
      { name: "info", light: "#1769b0", dark: "#6cc8ff", use: "Tips" },
      { name: "flame", light: "#c94f08", dark: "#ff9a4a", use: "Streaks" },
      { name: "quill", light: "#6a47f0", dark: "#c4a8ff", use: "Quills, the reward currency" },
    ],
  },
];

export const levelTokens = [
  { code: "Pre-A1", var: "--lv-pre", light: "#0f9f8c" },
  { code: "A1", var: "--lv-a1", light: "#1683c9" },
  { code: "A2", var: "--lv-a2", light: "#2f62e0" },
  { code: "B1", var: "--lv-b1", light: "#4a45d6" },
  { code: "B2", var: "--lv-b2", light: "#6a3cc9" },
  { code: "C1", var: "--lv-c1", light: "#8b31b3" },
  { code: "C2", var: "--lv-c2", light: "#ad2a7c" },
];

export const typeScale = [
  { token: "hero", size: "61px / 62px", use: "Marketing hero only" },
  { token: "display", size: "39px / 43px", use: "Page titles on large screens, big numbers" },
  { token: "h1", size: "31px / 37px", use: "Page titles, lesson prompts" },
  { token: "h2", size: "25px / 31px", use: "Section titles, feedback headline" },
  { token: "h3", size: "20px / 26px", use: "Card titles" },
  { token: "lead", size: "18px / 28px", use: "Intro paragraphs, answer options" },
  { token: "body", size: "16px / 24px", use: "Default text" },
  { token: "small", size: "14px / 20px", use: "Secondary text, labels" },
  { token: "caption", size: "12px / 16px", use: "Meta and fine print (never essential content)" },
];

export const radii = [
  { token: "xs", px: 6, use: "Keys, checkboxes, tiny chips" },
  { token: "sm", px: 10, use: "Word tiles, small blocks" },
  { token: "md", px: 14, use: "Inputs, answer tiles, list rows" },
  { token: "lg", px: 20, use: "Cards" },
  { token: "xl", px: 28, use: "Hero cards, sheets, dialogs" },
  { token: "full", px: 9999, use: "Buttons and pills: anything pressable" },
];

export const spacing = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80];

export const motion = [
  { token: "fast", value: "120ms", use: "Hover and press feedback" },
  { token: "base", value: "200ms", use: "Toggles, tabs, colour changes" },
  { token: "slow", value: "360ms", use: "Sheets, feedback panels, page entrances" },
  { token: "ease-standard", value: "cubic-bezier(.2,.8,.2,1)", use: "Most motion" },
  { token: "ease-pop", value: "cubic-bezier(.3,1.45,.45,1)", use: "Small celebrations, tile pops" },
];
