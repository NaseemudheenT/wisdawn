/** The learner's one-page setup, kept on this device (no account). */
export const SETUP_KEY = "englora-setup";

export type SetupChoices = { name?: string; level: string; goals: string[]; minutes: string };

export function readSetup(): SetupChoices | null {
  try {
    const raw = localStorage.getItem(SETUP_KEY);
    return raw ? (JSON.parse(raw) as SetupChoices) : null;
  } catch {
    return null;
  }
}

export function saveSetup(choices: SetupChoices) {
  try {
    localStorage.setItem(SETUP_KEY, JSON.stringify(choices));
  } catch {}
}
