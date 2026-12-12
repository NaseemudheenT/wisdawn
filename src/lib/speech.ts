"use client";

/**
 * Browser speech helpers. Phase 01 uses the browser's built-in voices so the
 * listening screens are real. Phase 07 swaps in licensed neural voices and a
 * proper pronunciation service behind the same functions.
 */

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, { rate = 0.9, accent = "en-GB", pitch = 1 }: { rate?: number; accent?: string; pitch?: number } = {}) {
  if (!canSpeak()) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  // Read symbols naturally: "Spain → Spanish" becomes "Spain, Spanish"; "·" becomes a pause.
  const u = new SpeechSynthesisUtterance(text.replace(/\s*→\s*/g, ", ").replace(/\s*·\s*/g, ", "));
  const voices = synth.getVoices();
  const voice =
    voices.find((v) => v.lang === accent && /natural|neural|premium|enhanced/i.test(v.name)) ??
    voices.find((v) => v.lang === accent) ??
    voices.find((v) => v.lang.replace("_", "-").startsWith(accent.slice(0, 2))) ??
    (accent.startsWith("en") ? voices.find((v) => v.lang.startsWith("en")) : undefined);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? accent;
  u.rate = rate;
  u.pitch = pitch;
  synth.speak(u);
  return true;
}

type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export function getRecognition(): RecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

/** Lowercase, strip punctuation and collapse spaces, for forgiving comparisons. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
