"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Mic, MicOff } from "lucide-react";
import { WisOrb, type OrbState } from "@/components/wis/orb";
import { listenLang, RecCtor, type Rec } from "@/components/wis/brain";
import { pickWisVoice, speak, stopSpeech } from "@/lib/speech";
import { hear, understood, type VoiceAnswer, type VoiceOptions } from "./wis-voice";

/** Steps where Wis only listens for "next" and "back" (the person taps or types the answer). */
const TAP_ONLY = new Set(["hello", "place", "look", "account"]);

/** What Wis adds after its question, so people know they can just say it. */
const SAY: Record<string, string> = {
  name: "Just say your name.",
  birthday: "Say the day, the month and the year.",
  you: "For example: I'm a girl from India, and I speak Hindi.",
  study: "School, college, university, working, or on your own?",
  hobbies: "Say a few, like football and music.",
  dream: "For example: I want to be a doctor.",
  course: "Say a course or a combo, like English and coding.",
  level: "New, a little, or confident?",
  rhythm: "For example: fifteen minutes in the evening.",
  place: "Type its name and tap it. Say next when you're done.",
  look: "Make it yours, or say next.",
  account: "Tap your face, a passkey or a password to lock it.",
};

/**
 * Wis guides setup: a small glowing orb that flies beside every setup step until setup is done. With voice on it asks
 * each question aloud, listens, fills in the answer and moves on by itself, so setup can be done by talking. Tap it to
 * talk (or to stop). Answers are understood on the device (wis-voice.ts); the browser's speech service turns speech
 * into text. Nothing is recorded or kept but the answers.
 */
export function useWisGuide({
  step,
  index,
  line,
  complete,
  options,
  voice,
  setVoice,
  apply,
  go,
}: {
  step: string;
  index: number;
  line: string;
  complete: boolean;
  options: VoiceOptions;
  voice: boolean;
  setVoice: (on: boolean) => void;
  apply: (a: VoiceAnswer) => void;
  go: (delta: number) => void;
}) {
  const [orb, setOrb] = useState<OrbState>("idle");
  const [caption, setCaption] = useState("");
  const rec = useRef<Rec | null>(null);
  const misses = useRef(0);
  const waitingFor = useRef<string | null>(null);
  const [applied, setApplied] = useState(0);
  const live = useRef({ step, line, complete, voice });
  useEffect(() => {
    live.current = { step, line, complete, voice };
  });

  const stopListening = () => {
    const r = rec.current;
    rec.current = null;
    if (r) {
      r.onresult = r.onend = r.onerror = null;
      try {
        r.abort();
      } catch {}
    }
  };

  const said = useRef(0);
  const say = (text: string, then?: () => void) => {
    stopListening();
    setOrb("speaking");
    const mine = ++said.current;
    const done = () => {
      if (mine !== said.current) return;
      said.current += 1;
      setOrb("idle");
      then?.();
    };
    const ok = speak(text, { accent: "en-GB", voiceName: pickWisVoice("en-GB")?.name, rate: 0.95, label: "Wis", quiet: true, onEnd: done });
    // No voice on this device, or the browser never reports the end: carry on after about the time it takes to say.
    if (!ok) done();
    else window.setTimeout(done, 1800 + text.split(/\s+/).length * 430);
  };

  const listen = () => {
    const Ctor = RecCtor();
    if (!Ctor || !live.current.voice) return;
    stopListening();
    const r = new Ctor();
    r.lang = listenLang("en-GB");
    r.interimResults = true;
    r.continuous = false;
    let got = false;
    r.onresult = (e) => {
      let text = "";
      let final = false;
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) final = true;
      }
      setCaption(text.trim());
      if (final && !got) {
        got = true;
        handle(text.trim());
      }
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setOrb("idle");
        setCaption("The microphone is off. Tap me to try again.");
        got = true;
      }
    };
    r.onend = () => {
      if (rec.current !== r) return;
      rec.current = null;
      if (got) return;
      setOrb("idle");
      misses.current += 1;
      if (misses.current <= 1 && live.current.voice) listen();
      else setCaption("Tap me when you want to talk.");
    };
    rec.current = r;
    try {
      r.start();
      setOrb("listening");
      setCaption("Listening…");
    } catch {
      setOrb("idle");
      setCaption("Tap me to talk.");
    }
  };

  const ask = (extra = true) => {
    const { step: s, line: l } = live.current;
    misses.current = 0;
    say(extra && SAY[s] ? `${l} ${SAY[s]}` : l, () => (RecCtor() ? listen() : undefined));
  };

  const handle = (said: string) => {
    const s = live.current.step;
    const a = hear(s, said, options);
    if (a.nav === "quiet") {
      setVoice(false);
      say("Okay. I'll be right here. Tap me whenever you want to talk.");
      return;
    }
    if (a.nav === "repeat") return ask();
    if (a.nav === "back") return go(-1);
    if (a.nav === "next") {
      if (live.current.complete) return go(1);
      return say("I still need an answer for this one.", listen);
    }
    if (TAP_ONLY.has(s) || !understood(a)) {
      misses.current += 1;
      if (misses.current <= 2) return say(TAP_ONLY.has(s) ? SAY[s] ?? "Say next when you're ready." : "Sorry, I didn't catch that. Say it again, or tap your answer.", listen);
      setOrb("idle");
      setCaption("Tap me to try again, or tap your answer.");
      return;
    }
    setOrb("thinking");
    apply(a);
    // The screen updates on the next render; then Wis moves on, or asks for what is still missing.
    waitingFor.current = s;
    setApplied((n) => n + 1);
  };

  // After an answer was applied: move on if the step is complete, otherwise ask for the rest.
  useEffect(() => {
    if (waitingFor.current !== step) return;
    const t = window.setTimeout(() => {
      waitingFor.current = null;
      if (complete) say("Got it.", () => go(1));
      else say(step === "birthday" ? "And the rest of the date?" : step === "you" ? "And are you a boy, a girl, or would you rather not say?" : "Anything else?", listen);
    }, 120);
    return () => window.clearTimeout(t);
    // Runs when the applied answer has rendered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applied]);

  // A new step: Wis asks its question (with voice on), then listens.
  useEffect(() => {
    if (!voice) {
      stopListening();
      return;
    }
    const t = window.setTimeout(() => ask(), 450);
    return () => window.clearTimeout(t);
    // Asks once per step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, voice]);

  useEffect(
    () => () => {
      stopListening();
      stopSpeech();
    },
    [],
  );

  /** Tapping Wis: talk if it isn't listening, stop if it is. */
  const tap = () => {
    if (orb === "listening") {
      stopListening();
      setOrb("idle");
      setCaption("Tap me to talk.");
      return;
    }
    if (!voice) setVoice(true);
    if (RecCtor()) {
      misses.current = 0;
      listen();
    } else ask();
  };

  return { orb, caption, tap, index, canHear: Boolean(RecCtor()) };
}

/** Where Wis flies to on each step, around the setup card (on phones it keeps to the corner, clear of the form). */
const SPOTS = [
  { x: 0.86, y: 0.2 },
  { x: 0.9, y: 0.46 },
  { x: 0.84, y: 0.72 },
  { x: 0.12, y: 0.62 },
  { x: 0.1, y: 0.3 },
];

export function WisFlyer({ orb, caption, tap, index, voice }: { orb: OrbState; caption: string; tap: () => void; index: number; voice: boolean }) {
  const still = useReducedMotion() ?? false;
  const [view, setView] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const size = () => setView({ w: window.innerWidth, h: window.innerHeight });
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);
  if (!view.w) return null;
  const phone = view.w < 900;
  const spot = phone ? { x: 0.84, y: 0.86 } : SPOTS[index % SPOTS.length];
  const S = phone ? 58 : 72;
  const left = spot.x < 0.5;
  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-40"
      initial={{ x: view.w * 1.1, y: view.h * 0.3, opacity: 0 }}
      animate={{ x: spot.x * view.w - S / 2, y: spot.y * view.h - S / 2, opacity: 1 }}
      transition={still ? { duration: 0 } : { type: "spring", stiffness: 38, damping: 11, mass: 1.1 }}
    >
      <motion.div animate={still ? {} : { y: [0, -9, 0], x: [0, 4, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }} className="relative">
        <button
          type="button"
          onClick={tap}
          aria-label={orb === "listening" ? "Wis is listening. Tap to stop." : "Talk to Wis"}
          className="pointer-events-auto relative grid place-items-center rounded-full bg-[#0b0820] shadow-[0_0_0_6px_rgb(120_100_255/0.14),0_18px_44px_-10px_rgb(90_70_255/0.85)] transition-transform active:scale-95"
          style={{ width: S, height: S }}
        >
          <WisOrb state={orb} size={S} />
          <span className={`absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full border-2 border-white/80 ${orb === "listening" ? "bg-[#2f2bb4]" : "bg-[#1a1448]"} text-white`} aria-hidden>
            {voice ? <Mic className="size-3.5" /> : <MicOff className="size-3.5" />}
          </span>
        </button>
        <AnimatePresence>
          {caption ? (
            <motion.p
              key={caption.slice(0, 12)}
              initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className={`absolute bottom-full mb-3 w-max max-w-[min(62vw,260px)] rounded-2xl bg-[#120c4a]/92 px-3.5 py-2 text-small font-semibold leading-snug text-white shadow-[0_12px_30px_-12px_rgb(0_0_0/0.6)] backdrop-blur ${left ? "left-0" : "right-0"}`}
              aria-live="polite"
            >
              {caption}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
