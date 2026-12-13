/**
 * Wisdawn's language registry. Four different things are kept apart:
 * - the interface language (Wisdawn's own buttons and screens),
 * - the course language (what the learner studies),
 * - the explanation language (the language a teacher explains in),
 * - the spoken language (voices and speech recognition).
 *
 * A language is only offered for the interface once its screens are translated: `screens` says how
 * much is done, and the app never claims more than that.
 */
export type AppLanguage = {
  code: string;
  english: string;
  native: string;
  dir: "ltr" | "rtl";
  /** BCP-47 voice for read-aloud. */
  voice: string;
  /** "full": every screen; "core": navigation, sign-in, setup, Home and lessons' buttons; "none": not yet. */
  screens: "full" | "core" | "none";
};

export const APP_LANGUAGES: AppLanguage[] = [
  { code: "en", english: "English", native: "English", dir: "ltr", voice: "en-GB", screens: "full" },
  { code: "hi", english: "Hindi", native: "हिन्दी", dir: "ltr", voice: "hi-IN", screens: "core" },
  { code: "ml", english: "Malayalam", native: "മലയാളം", dir: "ltr", voice: "ml-IN", screens: "core" },
  { code: "ta", english: "Tamil", native: "தமிழ்", dir: "ltr", voice: "ta-IN", screens: "core" },
  { code: "ar", english: "Arabic", native: "العربية", dir: "rtl", voice: "ar-SA", screens: "core" },
  { code: "ur", english: "Urdu", native: "اردو", dir: "rtl", voice: "ur-PK", screens: "none" },
  { code: "es", english: "Spanish", native: "Español", dir: "ltr", voice: "es-ES", screens: "core" },
  { code: "fr", english: "French", native: "Français", dir: "ltr", voice: "fr-FR", screens: "core" },
  { code: "pt", english: "Portuguese", native: "Português", dir: "ltr", voice: "pt-BR", screens: "none" },
  { code: "de", english: "German", native: "Deutsch", dir: "ltr", voice: "de-DE", screens: "none" },
  { code: "bn", english: "Bengali", native: "বাংলা", dir: "ltr", voice: "bn-IN", screens: "none" },
  { code: "zh", english: "Chinese", native: "中文", dir: "ltr", voice: "zh-CN", screens: "none" },
];

export const languageByCode = (code?: string) => APP_LANGUAGES.find((l) => l.code === code) ?? APP_LANGUAGES[0];
export const usableLanguages = () => APP_LANGUAGES.filter((l) => l.screens !== "none");
