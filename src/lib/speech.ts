"use client";

/**
 * The one audio controller for learning speech (listening, pronunciation, stories, books, dialogues).
 *
 * - Only one thing speaks at a time: a new request stops the old one, so voices never overlap.
 * - Play, Pause, Resume, Replay and Stop work from anywhere (the floating player uses them).
 * - Long texts are read sentence by sentence, because some browsers stop a single long utterance
 *   after about 15 seconds.
 * - When the device has no voice, or speech fails, a clear message is sent to the screen.
 * - Speech only starts when the learner asks for it (a tap) or an exercise legitimately needs it.
 */

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export type SpeechState = "idle" | "playing" | "paused";
type Line = { text: string; lang: string; rate: number; pitch: number; voiceIndex?: number };
type Job = { lines: Line[]; label: string; onEnd?: () => void; onBoundary?: (line: number, char: number) => void };

let state: SpeechState = "idle";
let current: Job | null = null;
let last: Job | null = null;
let token = 0;
const listeners = new Set<() => void>();
let cachedVoices: SpeechSynthesisVoice[] = [];

function emit() {
  listeners.forEach((l) => l());
}
function setState(next: SpeechState) {
  state = next;
  emit();
}
export function speechState() {
  return state;
}
export function speechLabel() {
  return current?.label ?? last?.label ?? "";
}
export function subscribeSpeech(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function voices() {
  if (!canSpeak()) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  voices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => voices());
}

export function pickVoice(accent: string, index = 0) {
  const all = voices();
  const exact = all.filter((v) => v.lang.replace("_", "-") === accent);
  const best = exact.filter((v) => /natural|neural|premium|enhanced|google/i.test(v.name));
  const same = all.filter((v) => v.lang.replace("_", "-").startsWith(accent.slice(0, 2)));
  const pool = best.length ? [...best, ...exact.filter((v) => !best.includes(v))] : exact.length ? exact : same;
  return pool.length ? pool[index % pool.length] : undefined;
}

export function audioProblem(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("wisdawn:audio-problem", { detail: message }));
}

/** Split long text into sentences so the browser never cuts it off. */
function chunks(text: string) {
  const clean = text.replace(/\s*→\s*/g, ", ").replace(/\s*·\s*/g, ", ").replace(/’/g, "'").trim();
  if (clean.length < 180) return [clean];
  return clean.match(/[^.!?;:]+[.!?;:]*\s*/g)?.map((x) => x.trim()).filter(Boolean) ?? [clean];
}

function run(job: Job) {
  if (!canSpeak()) {
    audioProblem("This browser cannot read aloud. Try Chrome, Edge or Safari.");
    return false;
  }
  const synth = window.speechSynthesis;
  token += 1;
  const mine = token;
  synth.cancel();
  current = job;
  last = job;
  const parts: { line: number; text: string; offset: number; src: Line }[] = [];
  job.lines.forEach((l, i) => {
    let offset = 0;
    for (const c of chunks(l.text)) {
      parts.push({ line: i, text: c, offset, src: l });
      offset += c.length + 1;
    }
  });
  if (!parts.length) return false;
  const say = (k: number) => {
    if (mine !== token) return;
    if (k >= parts.length) {
      current = null;
      setState("idle");
      job.onEnd?.();
      return;
    }
    const p = parts[k];
    const u = new SpeechSynthesisUtterance(p.text);
    const v = pickVoice(p.src.lang, p.src.voiceIndex ?? 0);
    if (v) u.voice = v;
    u.lang = v?.lang ?? p.src.lang;
    u.rate = p.src.rate;
    u.pitch = p.src.pitch;
    u.onboundary = (e) => {
      if (mine === token) job.onBoundary?.(p.line, p.offset + e.charIndex);
    };
    u.onend = () => say(k + 1);
    u.onerror = (e) => {
      if (mine !== token) return;
      // "interrupted" and "canceled" are our own Stop or a newer request: not a failure.
      if (e.error === "interrupted" || e.error === "canceled") return;
      current = null;
      setState("idle");
      audioProblem(
        e.error === "not-allowed"
          ? "Tap the play button to hear this. Your browser only plays sound after a tap."
          : e.error === "language-unavailable" || e.error === "voice-unavailable"
            ? "No voice for this language is installed on this device. Add one in your system's speech settings."
            : "The voice could not play. Check that your device is not muted and try again.",
      );
    };
    synth.speak(u);
  };
  setState("playing");
  say(0);
  // Chrome sometimes stays paused after another tab used speech: nudge it.
  if (synth.paused) synth.resume();
  return true;
}

export function speak(
  text: string,
  { rate = 0.9, accent = "en-GB", pitch = 1, label, onEnd, onBoundary }: { rate?: number; accent?: string; pitch?: number; label?: string; onEnd?: () => void; onBoundary?: (char: number) => void } = {},
) {
  return run({
    lines: [{ text, lang: accent, rate, pitch }],
    label: label ?? (text.length > 42 ? `${text.slice(0, 40).trim()}…` : text),
    onEnd,
    onBoundary: onBoundary ? (_l, c) => onBoundary(c) : undefined,
  });
}

/** Several lines in order (a dialogue), each in its own voice, with no overlap. */
export function speakLines(
  lines: { text: string; voice?: number; rate?: number; pitch?: number }[],
  { accent = "en-GB", label = "Dialogue", onEnd }: { accent?: string; label?: string; onEnd?: () => void } = {},
) {
  return run({
    lines: lines.map((l) => ({ text: l.text, lang: accent, rate: l.rate ?? 0.92, pitch: l.pitch ?? 1, voiceIndex: l.voice })),
    label,
    onEnd,
  });
}

export function pauseSpeech() {
  if (!canSpeak() || state !== "playing") return;
  window.speechSynthesis.pause();
  setState("paused");
}
export function resumeSpeech() {
  if (!canSpeak() || state !== "paused") return;
  window.speechSynthesis.resume();
  setState("playing");
}
export function stopSpeech() {
  if (!canSpeak()) return;
  token += 1;
  window.speechSynthesis.cancel();
  current = null;
  if (state !== "idle") setState("idle");
}
export function replaySpeech() {
  if (last) run(last);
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
