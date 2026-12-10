export const STEPS = ["goals", "level", "beginner", "placement", "daily-goal", "reminders", "preferences"] as const;
export type Step = (typeof STEPS)[number];
