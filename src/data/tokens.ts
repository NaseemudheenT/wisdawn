/**
 * Token reference for documentation. The source of truth is src/app/globals.css;
 * scripts/check-tokens.mjs fails the build if these values drift from it.
 */
export const colorTokens: { group: string; tokens: { name: string; light: string; dark: string; use: string }[] }[] = [
  {
    group: "Surfaces",
    tokens: [
      { name: "canvas", light: "#f5f6fb", dark: "#0b1030", use: "Page background" },
      { name: "surface", light: "#ffffff", dark: "#131a40", use: "Cards, sheets, inputs" },
      { name: "subtle", light: "#eef0f8", dark: "#1a2250", use: "Quiet fills, hovers, table heads" },
      { name: "muted", light: "#e3e6f2", dark: "#232c60", use: "Progress tracks, locked tiles" },
      { name: "line", light: "#dadeec", dark: "#29336a", use: "Borders and dividers" },
      { name: "line-strong", light: "#b9c0da", dark: "#3b4689", use: "Input borders, emphasis borders" },
    ],
  },
  {
    group: "Text",
    tokens: [
      { name: "fg", light: "#10163f", dark: "#eef0ff", use: "Primary text: blue-black ink" },
      { name: "fg-2", light: "#454d78", dark: "#b8bee4", use: "Secondary text" },
      { name: "fg-3", light: "#5f6790", dark: "#959cc9", use: "Tertiary text, meta, placeholders" },
    ],
  },
  {
    group: "Brand",
    tokens: [
      { name: "ink", light: "#2f3bd6", dark: "#8792ff", use: "Primary actions, links, focus" },
      { name: "ink-soft", light: "#e7e9ff", dark: "#222b6e", use: "Selected and active fills" },
      { name: "hl", light: "#ffe14d", dark: "#ffe14d", use: "Highlighter: the thing being learned, XP" },
      { name: "hl-soft", light: "#fff7c7", dark: "#3a3418", use: "Reminders, review prompts" },
    ],
  },
  {
    group: "Feedback",
    tokens: [
      { name: "ok", light: "#087a4e", dark: "#43d99b", use: "Correct, complete (text)" },
      { name: "ok-strong", light: "#14b075", dark: "#43d99b", use: "Correct, complete (fills)" },
      { name: "bad", light: "#c02a3a", dark: "#ff7a85", use: "Incorrect, errors: the red pen" },
      { name: "warn", light: "#9a5b00", dark: "#ffc15a", use: "Warnings, retries" },
      { name: "info", light: "#1769b0", dark: "#6cb8ff", use: "Tips, neutral notices" },
    ],
  },
  {
    group: "Engagement",
    tokens: [
      { name: "flame", light: "#c94f08", dark: "#ff8c3b", use: "Streaks" },
      { name: "quill", light: "#6a47f0", dark: "#a690ff", use: "Quills (reward currency)" },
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
