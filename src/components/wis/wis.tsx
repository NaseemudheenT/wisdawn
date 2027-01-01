"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { canSpeak, pickWisVoice, speak, stopSpeech } from "@/lib/speech";
import { explainThenAsk } from "@/lib/permissions";
import { RecCtor, WAKE_KEY, listenLang, useWisBrain, wakeMatch, type Rec } from "./brain";
import { shouldGreet, wisGreeting } from "@/lib/wis-greeting";
import { readLearner } from "@/lib/learner-store";
import { dueItems, readBrain, weakestSkill } from "@/lib/learning-engine";
import { WisOrb, type OrbState } from "./orb";
import { SearchSuggestions } from "./search-suggestions";

/**
 * Call Wis from anywhere (a menu item, the Control Center, a shortcut). `corner` keeps Wis small in the corner so
 * the learner can keep working while they talk; otherwise the orb fills the screen.
 */
export function openWis(prompt?: string, corner = false) {
  window.dispatchEvent(new CustomEvent("wisdawn:wis-open", { detail: { prompt, corner } }));
}
/** Turn "Hey Wis" on or off (the Wis page has the switch). */
export function setWisWake(on: boolean) {
  try {
    localStorage.setItem(WAKE_KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new CustomEvent("wisdawn:wis-wake", { detail: { on } }));
}

/**
 * Wis, the voice assistant. The Wis button in the top bar or the Control Center, "Hey Wis" (when switched on) or
 * Alt+W bring the full-screen orb; one tap shrinks it to a small panel so you can keep working while you talk. Wis listens, acts or answers out loud, listens once more for a follow-up, and
 * steps back. Typing and the conversation history live on the Wis AI page in the menu.
 * A screen reader still hears every reply through a hidden live region.
 */
export function Wis() {
  const { run, voice, child, name } = useWisBrain();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<OrbState>("idle");
  const [wake, setWake] = useState(false);
  const [problem, setProblem] = useState("");
  const [spoken, setSpoken] = useState("");
  const [suggest, setSuggest] = useState("");
  const [corner, setCorner] = useState(false);
  // What the learner is saying right now (live), shown under the orb like captions.
  const [heard, setHeard] = useState("");
  const [wakeReady, setWakeReady] = useState(false);
  const level = useRef(0);
  const rec = useRef<Rec | null>(null);
  const wakeRec = useRef<Rec | null>(null);
  const timer = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const openRef = useRef(false);
  const history = useRef<{ role: "user" | "assistant"; content: string }[]>([]);

  const close = useCallback(() => {
    openRef.current = false;
    window.clearTimeout(timer.current);
    rec.current?.abort();
    rec.current = null;
    stopSpeech();
    setOpen(false);
    setState("idle");
    window.setTimeout(() => opener.current?.focus?.(), 0);
  }, []);

  const chime = useCallback((up = true) => {
    try {
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      [up ? 660 : 880, up ? 990 : 660].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0, now + i * 0.09);
        g.gain.linearRampToValueAtTime(0.07, now + i * 0.09 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.35);
        o.connect(g).connect(ctx.destination);
        o.start(now + i * 0.09);
        o.stop(now + i * 0.09 + 0.4);
      });
      window.setTimeout(() => void ctx.close(), 700);
    } catch {}
  }, []);

  // Say something out loud with the orb pulsing to the words.
  const sayAloud = useCallback(
    (text: string, then: () => void) => {
      setSpoken(text);
      if (!canSpeak()) {
        setProblem("This browser can't speak. You can read and type to Wis on the Wis page.");
        return then();
      }
      setState("speaking");
      let ended = false;
      const end = () => {
        if (ended) return;
        ended = true;
        level.current = 0;
        then();
      };
      speak(text.replace(/\(?https?:\/\/\S+\)?/g, "").slice(0, 900), {
        accent: voice,
        voiceName: pickWisVoice(voice)?.name,
        rate: child ? 0.95 : 1.02,
        pitch: 1.04,
        label: "Wis",
        onBoundary: () => (level.current = 0.95),
        onEnd: end,
      });
      window.setTimeout(end, Math.min(45000, 2500 + text.length * 75));
    },
    [voice, child],
  );

  const listenRef = useRef<(followUp: boolean) => void>(() => {});
  const handle = useCallback(
    async (said: string) => {
      setState("thinking");
      history.current.push({ role: "user", content: said });
      setHeard(said);
      setSuggest("");
      const reply = await run(said, history.current, undefined, { spoken: true });
      setSuggest(reply.suggestions ?? "");
      if (!openRef.current) return;
      history.current.push({ role: "assistant", content: reply.text });
      history.current = history.current.slice(-18);
      sayAloud(reply.text, () => {
        if (!openRef.current) return;
        if (reply.done) timer.current = window.setTimeout(close, 450);
        else listenRef.current(true);
      });
    },
    [run, sayAloud, close],
  );

  const listen = useCallback(
    async (followUp: boolean) => {
      const C = RecCtor();
      if (!C) {
        setProblem("Speech recognition is not available in this browser. Use Chrome or Edge, or type to Wis on the Wis page.");
        setState("idle");
        return;
      }
      setProblem("");
      if (!(await explainThenAsk("microphone"))) {
        setProblem("Microphone access is needed to speak to Wis. Allow it in your browser settings, then try again.");
        setState("idle");
        return;
      }
      wakeRec.current?.abort();
      stopSpeech();
      rec.current?.abort();
      const r = new C();
      r.lang = listenLang(voice);
      r.continuous = false;
      r.interimResults = true;
      let final = "";
      let interim = "";
      let failed = false;
      setHeard("");
      r.onresult = (e) => {
        const finals: string[] = [];
        const live: string[] = [];
        for (let i = 0; i < e.results.length; i++) {
          const transcript = e.results[i][0]?.transcript?.trim();
          if (!transcript) continue;
          if (e.results[i].isFinal) finals.push(transcript);
          else live.push(transcript);
        }
        final = finals.join(" ").trim();
        interim = live.join(" ").trim();
        const visible = [final, interim].filter(Boolean).join(" ");
        setHeard(visible);
        window.clearTimeout(timer.current);
        // Stop after a short pause so the browser can deliver the final transcript promptly.
        timer.current = window.setTimeout(() => {
          if (rec.current === r) r.stop();
        }, 1400);
      };
      r.onerror = (e) => {
        if (e.error === "aborted") return;
        const apple = /Mac|iPhone|iPad/.test(navigator.userAgent) && !/Chrome|CriOS|Edg/.test(navigator.userAgent);
        const why =
          e.error === "service-not-allowed" && apple
            ? "Safari needs Dictation enabled. On Mac, open System Settings → Keyboard → Dictation. On iPhone or iPad, open Settings → General → Keyboard → Enable Dictation."
            : e.error === "not-allowed" || e.error === "service-not-allowed"
              ? "Wis needs microphone permission. Allow microphone access for this site in your browser settings, then try again."
              : e.error === "network"
                ? "The speech service could not connect. Check your internet connection and try again, or type to Wis."
                : e.error === "audio-capture"
                  ? "No microphone is available. Connect or select a microphone, then try again."
                  : e.error === "no-speech"
                    ? "I didn't catch any words. Tap the orb and speak a little closer to your microphone."
                    : e.error === "language-not-supported"
                      ? "Speech recognition does not support the selected language on this device. Change the app language or type to Wis."
                      : "Speech recognition stopped unexpectedly. Tap the orb to try again.";
        failed = true;
        setProblem(why);
        setState("idle");
      };
      r.onend = () => {
        if (rec.current === r) rec.current = null;
        window.clearTimeout(timer.current);
        if (!openRef.current || failed) return;
        const transcript = final || interim;
        if (transcript.trim()) {
          setHeard(transcript.trim());
          void handle(transcript.trim());
          return;
        }
        setState("idle");
        setProblem("I didn't catch that. Tap the orb and try again.");
      };
      rec.current = r;
      setState("listening");
      try {
        r.start();
      } catch {
        rec.current = null;
        setState("idle");
        setProblem("The microphone could not start. Check your browser permission and try again.");
        return;
      }
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (rec.current === r) r.stop();
      }, followUp ? 10000 : 12000);
    },
    [voice, handle, close, sayAloud],
  );
  useEffect(() => {
    listenRef.current = listen;
  }, [listen]);

  const begin = useCallback(
    (prompt?: string, small = false) => {
      setCorner(small);
      opener.current = document.activeElement as HTMLElement | null;
      openRef.current = true;
      history.current = [];
      setProblem("");
      setSpoken("");
      setHeard("");
      setOpen(true);
      chime(true);
      if (prompt && prompt.length > 1) window.setTimeout(() => void handle(prompt), 300);
      else if (shouldGreet()) {
        // First call of the day: Wis greets by name with what matters now, then listens.
        let due = 0;
        let weak: string | null = null;
        try {
          const b = readBrain();
          due = dueItems(b).length;
          weak = weakestSkill(b);
        } catch {}
        const hello = wisGreeting(readLearner(), new Date(), { due, weak });
        history.current.push({ role: "assistant", content: hello });
        window.setTimeout(() => sayAloud(hello, () => openRef.current && listenRef.current(true)), 380);
      } else window.setTimeout(() => listenRef.current(false), 380);
    },
    [chime, handle, sayAloud],
  );

  // Called from anywhere, or with Alt+W.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<{ prompt?: string; corner?: boolean }>).detail;
      begin(d?.prompt, Boolean(d?.corner));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "w" || e.key === "W" || e.code === "KeyW")) {
        e.preventDefault();
        if (openRef.current) close();
        else begin();
      }
      if (e.key === "Escape" && openRef.current) close();
    };
    window.addEventListener("wisdawn:wis-open", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wisdawn:wis-open", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [begin, close]);

  // "Hey Wis": an opt-in background listener, restarted when the browser stops it.
  useEffect(() => {
    const read = () => {
      try {
        setWake(localStorage.getItem(WAKE_KEY) === "on");
      } catch {}
    };
    const t = window.setTimeout(read, 0);
    const onWake = (e: Event) => setWake(Boolean((e as CustomEvent<{ on: boolean }>).detail?.on));
    window.addEventListener("wisdawn:wis-wake", onWake);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("wisdawn:wis-wake", onWake);
    };
  }, []);
  useEffect(() => {
    if (!wake || open) {
      wakeRec.current?.abort();
      wakeRec.current = null;
      return;
    }
    const C = RecCtor();
    if (!C) return;
    let stopped = false;
    let fails = 0;
    let pendTimer = 0;
    const cleanups: (() => void)[] = [];
    const runWake = () => {
      if (stopped || document.hidden || wakeRec.current) return;
      const r = new C();
      r.lang = listenLang(voice);
      r.continuous = true;
      // Interim results too: Wis comes the moment it hears its name, and Safari (which rarely marks results
      // final while listening) works as well as Chrome.
      r.interimResults = true;
      const fire = (rest: string) => {
        if (stopped) return;
        stopped = true;
        window.clearTimeout(pendTimer);
        try {
          r.abort();
        } catch {}
        wakeRec.current = null;
        begin(rest);
      };
      r.onresult = (e) => {
        fails = 0;
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          const m = wakeMatch(res[0].transcript);
          if (!m) continue;
          if (res.isFinal) return fire(m.rest);
          // Heard the name mid-sentence: wait for the rest of the request (or a short pause), then come.
          window.clearTimeout(pendTimer);
          pendTimer = window.setTimeout(() => fire(m.rest), m.rest ? 1200 : 700);
        }
      };
      r.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        fails += 1;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          // Safari (iPad) only lets listening start after a tap: wait for the next touch or key, then listen
          // again. Only a microphone the learner actually blocked turns the wake word off.
          stopped = true;
          void (async () => {
            try {
              const st = await navigator.permissions?.query({ name: "microphone" as PermissionName });
              if (st?.state === "denied") return setWisWake(false);
            } catch {}
            const again = () => {
              window.removeEventListener("pointerdown", again, true);
              window.removeEventListener("keydown", again, true);
              stopped = false;
              runWake();
            };
            window.addEventListener("pointerdown", again, true);
            window.addEventListener("keydown", again, true);
            cleanups.push(() => {
              window.removeEventListener("pointerdown", again, true);
              window.removeEventListener("keydown", again, true);
            });
          })();
        }
      };
      r.onend = () => {
        if (wakeRec.current === r) wakeRec.current = null;
        setWakeReady(false);
        // The browser stops listening now and then (silence, a minute passing): start again at once, and back off
        // gently if the speech service keeps failing (no connection).
        if (!stopped) window.setTimeout(runWake, fails > 1 ? Math.min(20000, 500 * 2 ** fails) : 250);
      };
      wakeRec.current = r;
      try {
        r.start();
        setWakeReady(true);
      } catch {
        wakeRec.current = null;
      }
    };
    runWake();
    const vis = () => !document.hidden && !wakeRec.current && runWake();
    document.addEventListener("visibilitychange", vis);
    return () => {
      stopped = true;
      window.clearTimeout(pendTimer);
      wakeRec.current?.abort();
      wakeRec.current = null;
      setWakeReady(false);
      document.removeEventListener("visibilitychange", vis);
      cleanups.forEach((f) => f());
    };
  }, [wake, open, voice, begin]);

  const tapOrb = () => {
    window.clearTimeout(timer.current);
    if (state === "listening") rec.current?.stop();
    else {
      stopSpeech();
      listen(false);
    }
  };

  return (
    <>
      {wake && wakeReady && !open ? (
        <span
          role="status"
          aria-label="Wis is listening for “Hey Wis”"
          title="Listening for “Hey Wis”"
          className="wis-wake-dot pointer-events-none fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-[max(12px,env(safe-area-inset-left))] z-[60] size-2.5 rounded-full bg-[#5ff0ff]"
        />
      ) : null}
      <AnimatePresence>
        {open && corner ? (
          <motion.div
            key="wis-corner"
            role="dialog"
            aria-label="Wis"
            className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-[max(16px,env(safe-area-inset-right))] z-[95] flex w-[min(340px,calc(100vw-32px))] items-center gap-3 rounded-[28px] bg-[#0b0820]/80 p-3 text-white shadow-[0_18px_50px_rgb(10_6_40/0.45)] backdrop-blur-xl"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
          >
            <button type="button" onClick={tapOrb} aria-label={state === "listening" ? "Wis is listening. Tap to finish" : "Tap to talk to Wis"} className="shrink-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/40">
              <WisOrb state={state} level={level} size={84} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-bold uppercase tracking-wide text-white/60">{state === "listening" ? "Listening" : state === "thinking" ? "Thinking" : state === "speaking" ? "Wis" : "Tap the orb to talk"}</p>
              <p className="line-clamp-4 text-small font-semibold leading-snug">{problem || spoken || "Ask anything, or tell me what to do. You can keep working."}</p>
              {heard && !problem ? (
                <p className="mt-1 line-clamp-2 rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white/75">
                  <span className="mr-1 uppercase tracking-wider text-white/45">You said</span>{heard}
                </p>
              ) : null}
              {suggest && !problem ? <SearchSuggestions html={suggest} className="mt-1 block h-[52px] w-full rounded-lg border-0 bg-transparent" /> : null}
              {problem ? (
                <Link href="/wis" onClick={close} className="mt-1 inline-block text-small font-bold text-[#c9b8ff] underline">
                  Type to Wis instead
                </Link>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col gap-1.5">
              <button type="button" onClick={() => setCorner(false)} aria-label="Full screen" className="grid size-8 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                <Maximize2 className="size-4" aria-hidden />
              </button>
              <button type="button" onClick={close} aria-label="Close Wis" className="grid size-8 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <p className="sr-only" aria-live="polite">
              {state === "listening" ? "Listening." : state === "thinking" ? "Thinking." : spoken}
            </p>
          </motion.div>
        ) : null}
        {open && !corner ? (
          <motion.div
            key="wis"
            role="dialog"
            aria-modal="true"
            aria-label="Wis is listening"
            className="fixed inset-0 z-[95] grid place-items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <button type="button" aria-label="Close Wis" onClick={close} className="absolute inset-0 cursor-default bg-[radial-gradient(60%_55%_at_50%_52%,rgba(40,18,110,0.55),rgba(3,3,14,0.86))] backdrop-blur-xl" />
            <motion.button
              type="button"
              onClick={tapOrb}
              aria-label={state === "listening" ? "Wis is listening. Tap to finish" : state === "speaking" ? "Wis is speaking. Tap to talk" : state === "thinking" ? "Wis is thinking" : "Tap to talk to Wis"}
              initial={{ scale: 0.2, opacity: 0, filter: "blur(18px)" }}
              animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
              exit={{ scale: 0.4, opacity: 0, filter: "blur(14px)" }}
              transition={{ type: "spring", stiffness: 170, damping: 18 }}
              className="relative rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/40"
            >
              <WisOrb state={state} level={level} size={320} />
            </motion.button>
            {!wake && RecCtor() ? (
              <button
                type="button"
                onClick={() => setWisWake(true)}
                className="absolute left-[max(16px,env(safe-area-inset-left))] top-[max(16px,env(safe-area-inset-top))] inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-small font-bold text-white/85 backdrop-blur hover:bg-white/20"
              >
                <span className="size-2 rounded-full bg-[#5ff0ff] shadow-[0_0_10px_#5ff0ff]" aria-hidden />
                Turn on “Hey Wis”
              </button>
            ) : null}
            {!problem ? (
              <div className="pointer-events-none absolute inset-x-4 bottom-[max(48px,calc(env(safe-area-inset-bottom)+40px))] mx-auto grid max-w-xl gap-2 text-center" aria-live="polite">
                {state === "listening" && !heard ? <p className="text-small font-semibold text-white/55">Listening… speak naturally</p> : null}
                {heard ? (
                  <div className="mx-auto max-w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-white/90 backdrop-blur-md">
                    <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/55">You said</p>
                    <p className="text-lead font-semibold leading-snug">“{heard}”</p>
                  </div>
                ) : null}
                {state === "thinking" ? <p className="text-small font-semibold text-white/55">Thinking…</p> : null}
                {spoken && state === "speaking" ? <p className="line-clamp-6 font-display text-[clamp(18px,2.4vw,24px)] font-[600] leading-snug text-white">{spoken}</p> : null}
              </div>
            ) : null}
            {suggest && !problem ? (
              <div className="absolute inset-x-4 bottom-[max(8px,env(safe-area-inset-bottom))] mx-auto max-w-xl">
                <SearchSuggestions html={suggest} />
              </div>
            ) : null}
            <div className="absolute right-[max(16px,env(safe-area-inset-right))] top-[max(16px,env(safe-area-inset-top))] flex gap-2">
              <button type="button" aria-label="Keep Wis in the corner and carry on working" onClick={() => setCorner(true)} className="grid size-11 place-items-center rounded-full bg-white/10 text-white/80 backdrop-blur hover:bg-white/20">
                <Minimize2 className="size-5" aria-hidden />
              </button>
              <button type="button" aria-label="Close Wis" onClick={close} className="grid size-11 place-items-center rounded-full bg-white/10 text-white/80 backdrop-blur hover:bg-white/20">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {problem ? (
              <div className="absolute inset-x-4 bottom-[max(28px,env(safe-area-inset-bottom))] mx-auto grid max-w-md gap-2 rounded-3xl bg-white/10 p-4 text-center text-white backdrop-blur">
                <p className="text-small font-semibold">{problem}</p>
                <Link href="/wis" onClick={close} className="justify-self-center rounded-full bg-white px-4 py-2 text-small font-bold text-[#1d1146]">
                  Open the Wis page
                </Link>
              </div>
            ) : null}
            <p className="sr-only" aria-live="polite">
              {state === "listening" ? `Listening${name ? `, ${name.split(" ")[0]}` : ""}.` : state === "thinking" ? "Thinking." : spoken}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
