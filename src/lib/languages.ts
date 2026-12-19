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
  { code: "bn", english: "Bengali", native: "বাংলা", dir: "ltr", voice: "bn-IN", screens: "core" },
  { code: "te", english: "Telugu", native: "తెలుగు", dir: "ltr", voice: "te-IN", screens: "core" },
  { code: "mr", english: "Marathi", native: "मराठी", dir: "ltr", voice: "mr-IN", screens: "core" },
  { code: "ta", english: "Tamil", native: "தமிழ்", dir: "ltr", voice: "ta-IN", screens: "core" },
  { code: "gu", english: "Gujarati", native: "ગુજરાતી", dir: "ltr", voice: "gu-IN", screens: "core" },
  { code: "kn", english: "Kannada", native: "ಕನ್ನಡ", dir: "ltr", voice: "kn-IN", screens: "core" },
  { code: "ml", english: "Malayalam", native: "മലയാളം", dir: "ltr", voice: "ml-IN", screens: "core" },
  { code: "pa", english: "Punjabi", native: "ਪੰਜਾਬੀ", dir: "ltr", voice: "pa-IN", screens: "core" },
  { code: "ur", english: "Urdu", native: "اردو", dir: "rtl", voice: "ur-PK", screens: "core" },
  { code: "ar", english: "Arabic", native: "العربية", dir: "rtl", voice: "ar-SA", screens: "core" },
  { code: "fa", english: "Persian", native: "فارسی", dir: "rtl", voice: "fa-IR", screens: "core" },
  { code: "zh", english: "Chinese", native: "中文", dir: "ltr", voice: "zh-CN", screens: "core" },
  { code: "ja", english: "Japanese", native: "日本語", dir: "ltr", voice: "ja-JP", screens: "core" },
  { code: "ko", english: "Korean", native: "한국어", dir: "ltr", voice: "ko-KR", screens: "core" },
  { code: "es", english: "Spanish", native: "Español", dir: "ltr", voice: "es-ES", screens: "core" },
  { code: "fr", english: "French", native: "Français", dir: "ltr", voice: "fr-FR", screens: "core" },
  { code: "pt", english: "Portuguese", native: "Português", dir: "ltr", voice: "pt-BR", screens: "core" },
  { code: "de", english: "German", native: "Deutsch", dir: "ltr", voice: "de-DE", screens: "core" },
  { code: "it", english: "Italian", native: "Italiano", dir: "ltr", voice: "it-IT", screens: "core" },
  { code: "nl", english: "Dutch", native: "Nederlands", dir: "ltr", voice: "nl-NL", screens: "core" },
  { code: "pl", english: "Polish", native: "Polski", dir: "ltr", voice: "pl-PL", screens: "core" },
  { code: "uk", english: "Ukrainian", native: "Українська", dir: "ltr", voice: "uk-UA", screens: "core" },
  { code: "ru", english: "Russian", native: "Русский", dir: "ltr", voice: "ru-RU", screens: "core" },
  { code: "tr", english: "Turkish", native: "Türkçe", dir: "ltr", voice: "tr-TR", screens: "core" },
  { code: "id", english: "Indonesian", native: "Bahasa Indonesia", dir: "ltr", voice: "id-ID", screens: "core" },
  { code: "ms", english: "Malay", native: "Bahasa Melayu", dir: "ltr", voice: "ms-MY", screens: "core" },
  { code: "vi", english: "Vietnamese", native: "Tiếng Việt", dir: "ltr", voice: "vi-VN", screens: "core" },
  { code: "th", english: "Thai", native: "ไทย", dir: "ltr", voice: "th-TH", screens: "core" },
  { code: "sw", english: "Swahili", native: "Kiswahili", dir: "ltr", voice: "sw-KE", screens: "core" },
];

export const languageByCode = (code?: string) => APP_LANGUAGES.find((l) => l.code === code) ?? APP_LANGUAGES[0];
export const usableLanguages = () => APP_LANGUAGES.filter((l) => l.screens !== "none");
