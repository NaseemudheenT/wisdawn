"use client";

import type { GuideMode } from "@/lib/guide-modes";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { formatDate, formatTime, understand, WIS_HELP, type WisAction } from "@/lib/wis-intents";
import { setAppLanguage, useAppLanguage } from "@/lib/i18n";
import { APP_LANGUAGES } from "@/lib/languages";
import { courses } from "@/lib/courses";
import { learnHref, switchCourse } from "@/lib/active-course";
import { useTheme } from "@/components/shell/preview";
import { setAmbient } from "@/components/studio/ambient";
import { startFocus, stopFocus } from "@/lib/focus";
import { useLearner } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";

export type WisSource = { title: string; url: string };
export type WisReply = { text: string; source?: WisSource; /** the action is done and Wis can step away */ done?: boolean };
export type Rec = { start: () => void; stop: () => void; abort: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: RecEvent) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
export type RecEvent = { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> };
export const RecCtor = () =>
  typeof window === "undefined" ? null : ((window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition ?? null);
export const WAKE_KEY = "wisdawn-wis-wake";
export const WAKE = /\b(hey\s+)?(wis|wiz|whiz|wisdawn)\b/i;

/**
 * What Wis understands and does, shared by the full-screen voice orb and the Wis chat page: it reads a request,
 * acts on it (opens a feature, switches course, changes the time of day or language, starts focus or music) or
 * answers it (Wisdawn AI when switched on, otherwise a short encyclopedia summary with its source).
 */
export function useWisBrain() {
  const router = useRouter();
  const s = useLearner();
  const lang = useAppLanguage();
  const { setTheme } = useTheme();
  const voice = APP_LANGUAGES.find((l) => l.code === lang)?.voice ?? "en-GB";
  const child = audienceOf(s?.profile) === "child";

  const ask = useCallback(
    async (question: string, topic?: string, history: { role: "user" | "assistant"; content: string }[] = [], mode?: GuideMode): Promise<WisReply> => {
      try {
        const r = await fetch("/api/assistant", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: [...history.slice(-8), { role: "user", content: question }], name: "Wis", search: true, mode, learner: { name: s?.profile?.name, ageGroup: s?.profile?.ageGroup, native: s?.profile?.nativeLanguage, country: s?.profile?.country, course: s?.profile?.courses?.[0], language: lang } }),
        });
        if (r.ok && r.body) {
          const reader = r.body.getReader();
          const dec = new TextDecoder();
          let out = "";
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            out += dec.decode(value, { stream: true });
          }
          const [body, src] = out.split("\u001eSOURCES");
          const clean = body.replace(/\u001eSEARCH/g, "").replace(/[*#`]/g, "").trim();
          let source: WisSource | undefined;
          try {
            const list = JSON.parse(src ?? "[]") as { url: string; title: string }[];
            if (list[0]) source = { title: list[0].title, url: list[0].url };
          } catch {}
          if (clean) return { text: clean, source };
        }
      } catch {}
      const q = (topic ?? question).replace(/[?.!]+$/, "").trim();
      const wikiLang = ["en", "hi", "ml", "ta", "te", "bn", "mr", "gu", "kn", "pa", "ur", "ar", "es", "fr", "de", "pt", "zh", "ja", "ko", "ru", "tr", "id", "vi", "th", "fa", "sw", "it", "nl", "pl", "uk", "ms"].includes(lang) ? lang : "en";
      try {
        const r = await fetch(`https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`);
        if (r.ok) {
          const j = (await r.json()) as { extract?: string; title?: string; content_urls?: { desktop?: { page?: string } }; type?: string };
          if (j.extract && j.type !== "disambiguation") {
            const short = j.extract.split(/(?<=[.!?।])\s+/).slice(0, 3).join(" ");
            return { text: short, source: { title: `Wikipedia: ${j.title}`, url: j.content_urls?.desktop?.page ?? `https://${wikiLang}.wikipedia.org` } };
          }
        }
      } catch {}
      return { text: "I can't answer that one yet: questions like this need Wisdawn's AI service, which isn't connected yet. I can still open features, switch courses, change the time of day and tell you the time anywhere." };
    },
    [lang, s?.profile],
  );

  /** Do what was asked, or find the answer. */
  const run = useCallback(
    async (raw: string, history: { role: "user" | "assistant"; content: string }[] = [], mode?: GuideMode): Promise<WisReply> => {
      const q = raw.trim();
      const a: WisAction = understand(q);
      const now = new Date();
      switch (a.kind) {
        case "time":
          return { text: a.zone ? `It's ${formatTime(now, a.zone, voice)} in ${a.city ? a.city.replace(/\b\w/g, (c) => c.toUpperCase()) : "that city"}.` : `It's ${formatTime(now, undefined, voice)}.` };
        case "date":
          return { text: `Today is ${formatDate(now, voice)}.` };
        case "go":
          router.push(a.href);
          return { text: `Opening ${a.label}.`, done: true };
        case "phase":
          setTheme(a.to);
          return { text: a.to === "auto" ? "Following the real time of day again." : a.to === "dark" || a.to === "light" ? `${a.to === "dark" ? "Dark" : "Light"} look on.` : `Here comes the ${a.to}.`, done: true };
        case "course": {
          const c = courses.find((x) => x.id === a.id);
          if (c) switchCourse(c.id, learnHref(c));
          return { text: `Switching to ${a.name}.`, done: true };
        }
        case "language":
          setAppLanguage(a.code);
          return { text: `Wisdawn is now in ${a.name}.`, done: true };
        case "music":
          setAmbient({ on: a.on });
          return { text: a.on ? "Playing calm music." : "Music off.", done: true };
        case "focus":
          startFocus(a.minutes);
          return { text: `Focus timer: ${a.minutes} minutes. You'll see it on the Dynamic Island.`, done: true };
        case "stop-focus":
          stopFocus();
          return { text: "Focus timer stopped.", done: true };
        case "help":
          return { text: WIS_HELP };
        case "bye":
          return { text: child ? "See you soon!" : "Okay.", done: true };
        case "ask":
          return ask(a.question, a.topic, history, mode);
      }
    },
    [ask, child, router, setTheme, voice],
  );

  return { run, voice, child, name: s?.profile?.name };
}
