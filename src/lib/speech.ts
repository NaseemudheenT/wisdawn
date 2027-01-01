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
type Line = { text: string; lang: string; rate: number; pitch: number; voiceIndex?: number; voiceName?: string };
type Job = { lines: Line[]; label: string; quiet?: boolean; onEnd?: () => void; onBoundary?: (line: number, char: number) => void };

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

// macOS novelty and robotic voices (Bells, Zarvox, the Eloquence set): never used for learning or for Wis.
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|deranged|hysterical)\b/i;
// Clear, warm voices that are pleasant to listen to for a long time.
const WARM = /samantha|serena|kate|stephanie|martha|libby|sonia|maisie|aria|jenny|emma|ava|allison|susan|karen|moira|tessa|fiona|veena|neerja|isha|zira|hazel|female/i;

/** How good a voice is for clear, natural speech in this accent (higher is better). */
function voiceScore(v: SpeechSynthesisVoice, accent: string) {
  if (NOVELTY.test(v.name)) return -1000;
  const lang = v.lang.replace("_", "-");
  let n = lang === accent ? 40 : lang.slice(0, 2) === accent.slice(0, 2) ? 24 : -500;
  if (/natural|neural|online|premium|enhanced/i.test(v.name)) n += 30;
  else if (/google/i.test(v.name)) n += 18;
  if (WARM.test(v.name)) n += 12;
  if (v.localService) n += 2;
  return n;
}

export function pickVoice(accent: string, index = 0) {
  const all = voices().filter((v) => !NOVELTY.test(v.name));
  const exact = all.filter((v) => v.lang.replace("_", "-") === accent);
  const best = exact.filter((v) => /natural|neural|premium|enhanced|google/i.test(v.name));
  const same = all.filter((v) => v.lang.replace("_", "-").startsWith(accent.slice(0, 2)));
  const pool = best.length ? [...best, ...exact.filter((v) => !best.includes(v))] : exact.length ? exact : same;
  return pool.length ? pool[index % pool.length] : undefined;
}

/** The voice Wis speaks with: the one the learner picked on the Wis page, otherwise the clearest, warmest one here. */
export const WIS_VOICE_KEY = "wisdawn-wis-voice";
export function wisVoices(accent: string) {
  return voices()
    .map((v) => ({ v, n: voiceScore(v, accent) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.v);
}
export function pickWisVoice(accent: string) {
  let saved = "";
  try {
    saved = localStorage.getItem(WIS_VOICE_KEY) ?? "";
  } catch {}
  const all = voices();
  return (saved && all.find((v) => v.name === saved)) || wisVoices(accent)[0];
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
    if (!job.quiet) audioProblem("This browser cannot read aloud. Try Chrome, Edge or Safari.");
    return false;
  }
  const synth = window.speechSynthesis;
  token += 1;
  const mine = token;
  const parts: { line: number; text: string; offset: number; src: Line }[] = [];
  job.lines.forEach((l, i) => {
    let offset = 0;
    for (const c of chunks(l.text)) {
      parts.push({ line: i, text: c, offset, src: l });
      offset += c.length + 1;
    }
  });
  synth.cancel();
  if (!parts.length) {
    current = null;
    setState("idle");
    job.onEnd?.();
    return false;
  }
  current = job;
  last = job;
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
    const v = (p.src.voiceName && voices().find((x) => x.name === p.src.voiceName)) || pickVoice(p.src.lang, p.src.voiceIndex ?? 0);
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
      if (!job.quiet) {
        audioProblem(
          e.error === "not-allowed"
            ? "Tap the play button to hear this. Your browser only plays sound after a tap."
            : e.error === "language-unavailable" || e.error === "voice-unavailable"
              ? "No voice for this language is installed on this device. Add one in your system's speech settings."
              : "The voice could not play. Check that your device is not muted and try again.",
        );
      }
      // Always release callers waiting for speech to finish, even when the device voice fails.
      job.onEnd?.();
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
  { rate = 0.9, accent = "en-GB", pitch = 1, label, voiceName, quiet, onEnd, onBoundary }: { rate?: number; accent?: string; pitch?: number; label?: string; voiceName?: string; quiet?: boolean; onEnd?: () => void; onBoundary?: (char: number) => void } = {},
) {
  return run({
    quiet,
    lines: [{ text, lang: accent, rate, pitch, voiceName }],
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

type RecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: { transcript: string; confidence: number };
};
type RecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<RecognitionResultLike>;
};
type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: RecognitionEventLike) => void) | null;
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
