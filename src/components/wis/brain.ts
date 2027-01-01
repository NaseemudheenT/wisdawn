"use client";

import { arithmetic, didntCatch, isKnowledgeQuestion, smallTalk } from "@/lib/wis-chat";
import { appVolume, muteApp, setAppVolume, unmuteApp } from "@/lib/app-volume";
import { TEACHERS, type TeacherId } from "@/lib/teachers";
import { friendTalk } from "@/lib/wis-friend";
import type { GuideMode } from "@/lib/guide-modes";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { formatDate, formatTime, understand, WIS_HELP, type WisAction } from "@/lib/wis-intents";
import { setAppLanguage, useAppLanguage } from "@/lib/i18n";
import { APP_LANGUAGES } from "@/lib/languages";
import { courses } from "@/lib/courses";
import { learnHref, switchCourse } from "@/lib/active-course";
import { useTheme } from "@/components/shell/preview";
import { ambientSetting, setAmbient } from "@/components/studio/ambient";
import { startFocus, stopFocus } from "@/lib/focus";
import { setSound, useLearner, type Profile } from "@/lib/learner-store";
import { enableLiveWeather, liveWeatherOn, readLiveWeather, refreshLiveWeather } from "@/lib/live-weather";
import { DREAMS, HOBBIES } from "@/components/setup/about-pickers";
import { MOTION_KEY, TEXT_KEY, setPref } from "@/lib/prefs";
import { setLife } from "@/lib/scene-pref";
import { setWorldChoice } from "@/lib/world-choice";
import { ageFrom, audienceOf } from "@/lib/audience";
import { readBrain, weakestSkill } from "@/lib/learning-engine";

export type WisSource = { title: string; url: string };
export type WisReply = { text: string; source?: WisSource; /** Google search suggestions (HTML) to show with a searched answer */ suggestions?: string; /** the action is done and Wis can step away */ done?: boolean };
export type Rec = { start: () => void; stop: () => void; abort: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: RecEvent) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
export type RecEvent = { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> };
export const RecCtor = () =>
  typeof window === "undefined" ? null : ((window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition ?? null);
export const WAKE_KEY = "wisdawn-wis-wake";
// Speech engines often hear "Wis" as "wiz", "whis", "wes", "wish", "this" or "with". The clear forms count anywhere
// after "hey"; the look-alike words ("this", "with", "is", "wish") only at the start of what was said, so ordinary
// talk doesn't call Wis by mistake.
const STRONG = "(?:wis+|wiz+|whiz+|whis+|wiss|weiss|wees|weez|wisdawn)";
const WEAK = "(?:wes+|vis+|wise|wish|with|this|is|was|whiskey|which)";
const CALL_WORD = "(?:hey|hi|hai|hay|ay|ey|hello|hallo|ok|okay|yo|oi)";
export const WAKE = new RegExp(`\\b${CALL_WORD}[,.\\s]+${STRONG}\\b|^\\s*${CALL_WORD}[,.\\s]+${WEAK}\\b|^\\s*${STRONG}\\b`, "i");
const ALONE = new RegExp(`^\\s*(?:${CALL_WORD}[,.\\s]+)?(?:${STRONG}|${WEAK})\\s*[.!?]?\\s*$`, "i");

/** Was Wis called? Returns what came after its name (the request, if any). */
export function wakeMatch(said: string): { rest: string } | null {
  const t = said.trim();
  if (!t) return null;
  if (ALONE.test(t)) return { rest: "" };
  const m = WAKE.exec(t);
  if (!m) return null;
  return { rest: t.slice((m.index ?? 0) + m[0].length).replace(/^[,.!?\s]+/, "").trim() };
}

/** The language to listen in: the person's own English (en-IN, en-US...) when Wisdawn is in English. */
export function listenLang(voice: string) {
  if (typeof navigator === "undefined") return voice;
  const own = navigator.language || "";
  return voice.startsWith("en") && /^en-[A-Z]{2}$/i.test(own) ? own : voice;
}

/** Who founded Wisdawn, in one place so Wis always says the same. */
export const FOUNDER_LINE = "Wisdawn was founded by Naseem. He built it so anyone, of any age, anywhere, can learn almost anything.";

/**
 * What Wis understands and does, shared by the full-screen voice orb and the Wis chat page: it reads a request,
 * acts on it (opens a feature, switches course, changes the time of day or language, starts focus or music) or
 * answers it (Wisdawn AI when switched on, otherwise a short encyclopedia summary with its source).
 */
export function useWisBrain() {
  const router = useRouter();
  const s = useLearner();
  const lang = useAppLanguage();
  const { setTheme, setWeather } = useTheme();
  const voice = APP_LANGUAGES.find((l) => l.code === lang)?.voice ?? "en-GB";
  const child = audienceOf(s?.profile) === "child";

  const ask = useCallback(
    async (question: string, topic?: string, history: { role: "user" | "assistant"; content: string }[] = [], mode?: GuideMode, spoken = false, teacher?: TeacherId): Promise<WisReply> => {
      try {
        const r = await fetch("/api/assistant", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: [...history.slice(-16), { role: "user", content: question }], name: teacher ? TEACHERS[teacher].name : "Wis", teacher, search: true, mode, voice: spoken, screen: readScreen(), learner: { name: s?.profile?.name, ageGroup: s?.profile?.ageGroup, native: s?.profile?.nativeLanguage, country: s?.profile?.country, course: s?.profile?.courses?.[0], language: lang, about: aboutFor(s?.profile), ...learningNow() } }),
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
          const [main, src] = out.split("\u001eSOURCES");
          const [body, sug] = main.split("\u001eSUGGEST");
          let suggestions: string | undefined;
          try {
            if (sug) suggestions = new TextDecoder().decode(Uint8Array.from(atob(sug.trim()), (ch) => ch.charCodeAt(0)));
          } catch {}
          const clean = body.replace(/\u001eSEARCH/g, "").replace(/[*#`]/g, "").replace(spoken ? /\(?https?:\/\/\S+\)?/g : /$^/, "").trim();
          let source: WisSource | undefined;
          try {
            const list = JSON.parse(src ?? "[]") as { url: string; title: string }[];
            if (list[0]) source = { title: list[0].title, url: list[0].url };
          } catch {}
          if (clean) return { text: clean, source, suggestions };
        }
      } catch {}
      // Without the AI service, Wis still talks like a friend: everyday conversation and sums first, an
      // encyclopedia answer only for a real question about the world, and an honest "say that another way" otherwise.
      const ctx = { name: s?.profile?.name, child, last: [...history].reverse().find((h) => h.role === "assistant")?.content };
      const talk = smallTalk(question, ctx);
      if (talk) return { text: talk };
      const sum = arithmetic(question);
      if (sum) return { text: sum };
      if (!isKnowledgeQuestion(question)) return { text: didntCatch(question, ctx) };
      const q = (topic ?? question).trim();
      try {
        const r = await fetch(`/api/knowledge?q=${encodeURIComponent(q)}&lang=${encodeURIComponent(lang)}`);
        const j = (await r.json()) as { found?: boolean; title?: string; text?: string; url?: string };
        if (j.found && j.text) {
          const short = j.text.split(/(?<=[.!?।])\s+/).slice(0, 2).join(" ");
          return { text: short, source: { title: `Wikipedia: ${j.title}`, url: j.url ?? "https://wikipedia.org" } };
        }
      } catch {}
      return { text: "I don't know that one yet. Try asking it another way, or ask me to explain a topic from your course." };
    },
    [lang, s?.profile, child],
  );

  /** Do what was asked, or find the answer. */
  const run = useCallback(
    async (raw: string, history: { role: "user" | "assistant"; content: string }[] = [], mode?: GuideMode, opts: { spoken?: boolean; teacher?: TeacherId } = {}): Promise<WisReply> => {
      const q = raw.trim();
      const mine = aboutAnswer(q, s?.profile);
      if (mine) return { text: mine };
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
          setAmbient(a.mood ? { on: true, mood: a.mood } : { on: a.on });
          return { text: a.on ? `Playing ${a.mood ?? "calm"} music.` : "Music off.", done: true };
        case "volume": {
          // The app's own volume (a web page can't move the computer's system volume): sounds, voices, music and videos.
          const before = appVolume();
          const now =
            a.to === "mute" ? muteApp() : a.to === "unmute" ? unmuteApp() : a.to === "set" ? setAppVolume(a.value ?? before) : setAppVolume(before + (a.to === "up" ? 0.2 : -0.2));
          const amb = ambientSetting();
          if (a.to === "mute") setAmbient({ on: false });
          else if (before > 0 && now !== before) setAmbient({ music: Math.min(1, amb.music * (now / before)), nature: Math.min(1, amb.nature * (now / before)) });
          if (a.to === "mute") return { text: "Muted. Say “unmute” when you want the sound back.", done: true };
          return { text: `Volume ${Math.round(now * 100)}%.${now >= 1 && a.to === "up" ? " That's the loudest Wisdawn goes; your computer's own volume controls the rest." : ""}`, done: true };
        }
        case "focus":
          startFocus(a.minutes);
          return { text: `Focus timer: ${a.minutes} minutes. You'll see it on the Dynamic Island.`, done: true };
        case "stop-focus":
          stopFocus();
          return { text: "Focus timer stopped.", done: true };
        case "help":
          return { text: WIS_HELP };
        case "hello":
          return { text: friendTalk(q.replace(/^(hey|hi|ok|okay|hello)?[,\s]*(wis+|wiz|whiz|wisdawn)[,\s]*/i, "") || "hello", { name: s?.profile?.name, child }) ?? "Hey! How's it going?" };
        case "thanks":
          return { text: friendTalk("thank you", { name: s?.profile?.name, child }) ?? "Anytime!", done: true };
        case "founder":
          return { text: /\byou\b/i.test(q) && !/wisdawn/i.test(q) ? `I'm Wis, Wisdawn's AI. ${FOUNDER_LINE}` : FOUNDER_LINE };
        case "setting":
          if (a.key === "sound") setSound(a.on);
          else if (a.key === "text") setPref(TEXT_KEY, a.on);
          else if (a.key === "motion") setPref(MOTION_KEY, a.on);
          else if (a.key === "life") setLife(a.on);
          else window.dispatchEvent(new CustomEvent("wisdawn:wis-wake", { detail: { on: a.on } }));
          if (a.key === "wake") {
            try {
              localStorage.setItem(WAKE_KEY, a.on ? "on" : "off");
            } catch {}
          }
          return { text: `${a.label} ${a.on ? "on" : "off"}.`, done: true };
        case "weather":
          setWeather(a.to);
          return { text: a.to === "auto" ? "Back to the real weather." : `Okay, ${a.to === "clear" ? "clear skies" : a.to}. Indoors stays dry; it shows outside.`, done: true };
        case "forecast": {
          let wx = readLiveWeather();
          if (!wx && liveWeatherOn()) wx = await refreshLiveWeather().catch(() => null);
          if (!wx) {
            try {
              wx = await enableLiveWeather();
            } catch {
              return { text: "I need your location for the real weather. Allow it when your browser asks, or switch on Live weather in the Control Center." };
            }
          }
          const words: Record<string, string> = { clear: wx.night ? "clear" : "sunny", cloudy: "cloudy", rain: "rainy", snow: "snowy", storm: "stormy", fog: "foggy" };
          const next = wx.hours?.find((h) => h.weather === "rain" || h.weather === "storm");
          return {
            text: `${wx.place ? `In ${wx.place}` : "Outside"} it's ${Math.round(wx.temp)}° and ${words[wx.weather] ?? wx.weather}${typeof wx.hi === "number" && typeof wx.lo === "number" ? `, with a high of ${Math.round(wx.hi)}° and a low of ${Math.round(wx.lo)}°` : ""}.${next ? ` Rain is likely around ${next.label}.` : ""}`,
            source: { title: "Open-Meteo", url: "https://open-meteo.com" },
          };
        }
        case "world":
          setWorldChoice(a.to);
          return { text: a.to === "auto" ? "Back to your course's places." : `Welcome to ${a.to === "space" ? "space" : "the ocean"}.`, done: true };
        case "bye":
          return { text: friendTalk("bye", { name: s?.profile?.name, child }) ?? "See you soon!", done: true };
        case "ask":
          return ask(a.question, a.topic, history, mode, opts.spoken, opts.teacher);
      }
    },
    [ask, child, router, setTheme, setWeather, voice, s?.profile],
  );

  return { run, voice, child, name: s?.profile?.name };
}

/** The page the learner is looking at: its address, title and the visible text of the main area (capped). */
function readScreen() {
  try {
    const main = document.getElementById("main");
    const text = (main?.innerText ?? "").replace(/\s+\n/g, "\n").replace(/\n{3,}/g, "\n\n").slice(0, 2000);
    return { path: location.pathname, title: document.title, text };
  } catch {
    return undefined;
  }
}

/** What the learner told Wisdawn about themselves, in words Wis can use (for the AI service). */
export function aboutFor(p?: Profile | null) {
  const a = p?.about;
  if (!a && !p?.birthDate) return undefined;
  const label = (list: { id: string; label: string }[], id?: string) => (id ? (list.find((x) => x.id === id)?.label ?? id) : undefined);
  return {
    age: p?.birthDate ? ageFrom(p.birthDate) : undefined,
    hobbies: (a?.hobbies ?? []).map((h) => label(HOBBIES, h)).filter(Boolean).slice(0, 10) as string[],
    dream: [label(DREAMS, a?.dream), a?.dreamWords].filter(Boolean).join(": ") || undefined,
    study: a?.status ? [a.status, a.institution?.name, a.institution?.city, a.institution?.country, a.year, a.subject].filter(Boolean).join(", ") : undefined,
    studyTime: a?.studyTime,
  };
}

/** Questions about the learner themselves ("what's my dream?", "how old am I?"), answered from their profile. */
export function aboutAnswer(q: string, p?: Profile | null): string | null {
  if (!p) return null;
  const t = q.toLowerCase();
  if (!/\b(my|me|i|am i)\b/.test(t)) return null;
  const a = p.about ?? {};
  const label = (list: { id: string; label: string }[], id?: string) => (id ? (list.find((x) => x.id === id)?.label ?? id) : "");
  if (/what('?s| is) my name|who am i/.test(t)) return `You're ${p.name}!`;
  if (/how old am i|my age/.test(t) && p.birthDate) return `You're ${ageFrom(p.birthDate)}.`;
  if (/my dream/.test(t)) return a.dream || a.dreamWords ? `Your dream: ${[label(DREAMS, a.dream), a.dreamWords].filter(Boolean).join(", ")}. I'm here to help you get there.` : "You haven't told me your dream yet. Add it in your profile and I'll help you work towards it.";
  if (/my (hobbies|hobby|interests)|what do i (like|love)/.test(t)) return a.hobbies?.length ? `You love ${a.hobbies.map((h) => label(HOBBIES, h).toLowerCase()).join(", ")}.` : "You haven't added hobbies yet. You can add them in your profile.";
  if (/my (school|college|university|uni|class|grade)|where do i study/.test(t))
    return a.institution ? `You study at ${a.institution.name}${a.institution.city ? ` in ${a.institution.city}` : ""}${a.year ? `, ${a.year}` : ""}${a.subject ? `, ${a.subject}` : ""}.` : "You haven't added where you study yet. Add it in your profile.";
  return null;
}


/** What Wis should know about how the learner is doing right now (their weakest skill), from this device only. */
function learningNow(): { weak?: string } {
  try {
    const w = weakestSkill(readBrain());
    return w ? { weak: w } : {};
  } catch {
    return {};
  }
}
