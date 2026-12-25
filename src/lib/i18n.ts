"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MESSAGES, type ExtraKey, type MessageKey } from "@/data/i18n";
import { languageByCode } from "./languages";
import { readLearner, useLearner } from "./learner-store";

/**
 * Wisdawn's interface language. The learner's choice (setup or Settings) wins; before sign-in, the
 * device's own language is used when Wisdawn has it. Untranslated text falls back to English.
 */
const KEY = "wisdawn-lang";
const subs = new Set<() => void>();

export function setAppLanguage(code: string) {
  try {
    localStorage.setItem(KEY, code);
  } catch {}
  subs.forEach((f) => f());
  // The change of language plays its transition, and the background travels to that language's country.
  window.dispatchEvent(new CustomEvent("wisdawn:language", { detail: code }));
}

function deviceLanguage() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && MESSAGES[saved]) return saved;
    const nav = (navigator.language || "en").slice(0, 2);
    return MESSAGES[nav] ? nav : "en";
  } catch {
    return "en";
  }
}

export function useAppLanguage(): string {
  const s = useLearner();
  const device = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    deviceLanguage,
    () => "en",
  );
  const chosen = s?.profile?.appLanguage;
  return chosen && MESSAGES[chosen] ? chosen : device;
}

export function useT() {
  const lang = useAppLanguage();
  const m = MESSAGES[lang] ?? MESSAGES.en;
  return (key: MessageKey | ExtraKey) => m[key] ?? MESSAGES.en[key];
}

/**
 * Keeps <html lang> in step with the choice. Right-to-left languages (Arabic) flip the page content;
 * the frame around it (menu, top bar, Control Center) keeps its places so nothing moves under the learner's hand.
 */
export function LanguageSync() {
  const lang = useAppLanguage();
  useEffect(() => {
    const l = languageByCode(lang);
    document.documentElement.lang = lang === "en" ? "en-GB" : lang;
    document.documentElement.dataset.dir = l.dir;
  }, [lang]);
  return null;
}

export const currentLanguage = () => readLearner().profile?.appLanguage ?? "en";
