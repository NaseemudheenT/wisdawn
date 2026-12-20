"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { canSpeak, speak, stopSpeech } from "@/lib/speech";
import { RecCtor, WAKE, WAKE_KEY, useWisBrain, type Rec } from "./brain";
import { WisOrb, type OrbState } from "./orb";

/** Call Wis from anywhere (a menu item, the Control Center, a shortcut). */
export function openWis(prompt?: string) {
  window.dispatchEvent(new CustomEvent("wisdawn:wis-open", { detail: { prompt } }));
}
/** Turn "Hey Wis" on or off (the Wis page has the switch). */
export function setWisWake(on: boolean) {
  try {
    localStorage.setItem(WAKE_KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new CustomEvent("wisdawn:wis-wake", { detail: { on } }));
}

/**
 * Wis, the voice assistant: invisible until called with "Hey Wis" (when switched on), Alt+W or the menu. Then the
 * whole screen dims and the living orb rises. It is voice only: Wis listens, acts or answers out loud, listens once
 * more for a follow-up, and disappears. Typing and the conversation history live on the Wis page in the menu.
 * A screen reader still hears every reply through a hidden live region.
 */
export function Wis() {
  const { run, voice, child, name } = useWisBrain();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<OrbState>("idle");
  const [wake, setWake] = useState(false);
  const [problem, setProblem] = useState("");
  const [spoken, setSpoken] = useState("");
  const level = useRef(0);
  const rec = useRef<Rec | null>(null);
  const wakeRec = useRef<Rec | null>(null);
  const mic = useRef<{ stream: MediaStream; ctx: AudioContext; raf: number } | null>(null);
  const timer = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const openRef = useRef(false);
  const history = useRef<{ role: "user" | "assistant"; content: string }[]>([]);

  const stopMic = useCallback(() => {
    const m = mic.current;
    mic.current = null;
    if (!m) return;
    cancelAnimationFrame(m.raf);
    m.stream.getTracks().forEach((t) => t.stop());
    void m.ctx.close();
  }, []);
  // Live microphone level, so the orb moves with your voice.
  const startMic = useCallback(async () => {
    if (mic.current || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (!openRef.current) return stream.getTracks().forEach((t) => t.stop());
      const ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      const tick = () => {
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += ((v - 128) / 128) ** 2;
        level.current = Math.min(1, Math.sqrt(sum / buf.length) * 5);
        if (mic.current) mic.current.raf = requestAnimationFrame(tick);
      };
      mic.current = { stream, ctx, raf: requestAnimationFrame(tick) };
    } catch {}
  }, []);

  const close = useCallback(() => {
    openRef.current = false;
    window.clearTimeout(timer.current);
    rec.current?.abort();
    rec.current = null;
    stopSpeech();
    stopMic();
    setOpen(false);
    setState("idle");
    window.setTimeout(() => opener.current?.focus?.(), 0);
  }, [stopMic]);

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
      speak(text.slice(0, 700), {
        accent: voice,
        rate: child ? 0.92 : 1,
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
      const reply = await run(said, history.current);
      if (!openRef.current) return;
      history.current.push({ role: "assistant", content: reply.text });
      history.current = history.current.slice(-12);
      sayAloud(reply.text, () => {
        if (!openRef.current) return;
        if (reply.done) timer.current = window.setTimeout(close, 450);
        else listenRef.current(true);
      });
    },
    [run, sayAloud, close],
  );

  const listen = useCallback(
    (followUp: boolean) => {
      const C = RecCtor();
      if (!C) {
        setProblem("Voice isn't available in this browser. You can type to Wis on the Wis page.");
        sayAloud("Voice isn't available in this browser. You can type to me on the Wis page.", () => undefined);
        return;
      }
      wakeRec.current?.abort();
      stopSpeech();
      rec.current?.abort();
      const r = new C();
      r.lang = voice;
      r.continuous = false;
      r.interimResults = true;
      let final = "";
      let heardAny = false;
      r.onresult = (e) => {
        heardAny = true;
        window.clearTimeout(timer.current);
        for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) final += e.results[i][0].transcript;
      };
      let failed = false;
      r.onerror = (e) => {
        // Say what went wrong and stay open, so the person isn't left wondering why Wis vanished.
        const why =
          e.error === "not-allowed" || e.error === "service-not-allowed"
            ? "Wis needs the microphone. Allow it for this site in your browser, or type to Wis on the Wis page."
            : e.error === "network"
              ? "Wis couldn't reach the speech service, so it can't hear you right now. Check your connection, or type to Wis on the Wis page."
              : e.error === "audio-capture"
                ? "No microphone was found. Plug one in, or type to Wis on the Wis page."
                : "";
        if (!why) return;
        failed = true;
        setProblem(why);
        setState("idle");
      };
      r.onend = () => {
        rec.current = null;
        if (!openRef.current || failed) return;
        if (final.trim()) return void handle(final.trim());
        setState("idle");
        // Nothing said: step away quietly (a follow-up that never came) or after a short wait.
        if (!heardAny) timer.current = window.setTimeout(close, followUp ? 300 : 1800);
      };
      rec.current = r;
      setState("listening");
      void startMic();
      try {
        r.start();
      } catch {
        setState("idle");
      }
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => !heardAny && r.stop(), followUp ? 6000 : 8000);
    },
    [voice, handle, startMic, close, sayAloud],
  );
  useEffect(() => {
    listenRef.current = listen;
  }, [listen]);

  const begin = useCallback(
    (prompt?: string) => {
      opener.current = document.activeElement as HTMLElement | null;
      openRef.current = true;
      history.current = [];
      setProblem("");
      setSpoken("");
      setOpen(true);
      chime(true);
      if (prompt && prompt.length > 1) window.setTimeout(() => void handle(prompt), 300);
      else window.setTimeout(() => listenRef.current(false), 380);
    },
    [chime, handle],
  );

  // Called from anywhere, or with Alt+W.
  useEffect(() => {
    const onOpen = (e: Event) => begin((e as CustomEvent<{ prompt?: string }>).detail?.prompt);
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
    const runWake = () => {
      if (stopped || document.hidden) return;
      const r = new C();
      r.lang = voice;
      r.continuous = true;
      r.interimResults = false;
      r.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const said = e.results[i][0].transcript;
          const m = WAKE.exec(said);
          if (m) {
            stopped = true;
            r.abort();
            begin(said.slice((m.index ?? 0) + m[0].length).trim());
            return;
          }
        }
      };
      r.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          stopped = true;
          setWisWake(false);
        }
      };
      r.onend = () => {
        if (!stopped) window.setTimeout(runWake, 400);
      };
      wakeRec.current = r;
      try {
        r.start();
      } catch {}
    };
    runWake();
    const vis = () => !document.hidden && !wakeRec.current && runWake();
    document.addEventListener("visibilitychange", vis);
    return () => {
      stopped = true;
      wakeRec.current?.abort();
      wakeRec.current = null;
      document.removeEventListener("visibilitychange", vis);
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
      {wake && !open ? (
        <button type="button" onClick={() => begin()} title="Wis is listening for “Hey Wis”" aria-label="Wis is listening for Hey Wis. Call Wis" className="fixed bottom-[calc(86px+env(safe-area-inset-bottom))] left-3 z-[60] size-3 rounded-full bg-[radial-gradient(circle,#b9a6ff,#6d4dff)] shadow-[0_0_10px_3px_rgba(140,110,255,0.6)] lg:bottom-4" />
      ) : null}
      <AnimatePresence>
        {open ? (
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
            <button type="button" aria-label="Close Wis" onClick={close} className="absolute right-[max(16px,env(safe-area-inset-right))] top-[max(16px,env(safe-area-inset-top))] grid size-11 place-items-center rounded-full bg-white/10 text-white/80 backdrop-blur hover:bg-white/20">
              <X className="size-5" aria-hidden />
            </button>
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
