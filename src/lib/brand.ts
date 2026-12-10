/**
 * Product identity. Change the name here and it changes everywhere.
 * Name: Englora (English + aura/gloria). Checked against existing language apps in December 2026.
 */
export const brand = {
  name: "Englora",
  tagline: "English, from your first letter to full fluency.",
  description:
    "A complete English course from absolute beginner (Pre-A1) to proficient (C2): structured lessons, practice labs, speaking with an AI tutor, and progress you can measure skill by skill.",
  currency: { singular: "quill", plural: "quills" },
  supportEmail: "support@englora.app",
} as const;

/** Shown on every screen while Phase 01 screens run on sample data. */
export const designPreview = process.env.NEXT_PUBLIC_DESIGN_PREVIEW !== "false";
