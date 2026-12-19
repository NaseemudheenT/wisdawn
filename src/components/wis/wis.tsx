"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Ear, EarOff, Mic, Send, X } from "lucide-react";
import { formatDate, formatTime, understand, WIS_HELP, type WisAction } from "@/lib/wis-intents";
import { canSpeak, speak, stopSpeech } from "@/lib/speech";
import { setAppLanguage, useAppLanguage } from "@/lib/i18n";
import { APP_LANGUAGES } from "@/lib/languages";
import { courses } from "@/lib/courses";
import { learnHref, switchCourse } from "@/lib/active-course";
import { useTheme } from "@/components/shell/preview";
import { setAmbient } from "@/components/studio/ambient";
import { startFocus, stopFocus } from "@/lib/focus";
import { useLearner } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";
import { cn } from "@/lib/cn";

type Line = { who: "you" | "wis"; text: string; source?: { title: string; url: string } };
type Rec = { start: () => void; stop: () => void; abort: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: RecEvent) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
type RecEvent = { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> };
const RecCtor = () => (typeof window === "undefined" ? null : ((window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition ?? null));
const WAKE_KEY = "wisdawn-wis-wake";
const WAKE = /\b(hey\s+)?(wis|wiz|whiz|wisdawn)\b/i;

/** Open Wis from anywhere (menu, Control Center, a shortcut). */
export function openWis(prompt?: string) {
  window.dispatchEvent(new CustomEvent("wisdawn:wis-open", { detail: { prompt } }));
}

/**
 * Wis: Wisdawn's personal assistant. Invisible until called: say "Hey Wis" (when wake word is on), press Alt+W,
 * or pick Wis in the menu. A living orb rises, you talk or type, Wis acts (opens features, switches course,
 * changes the time of day, tells the time anywhere) or answers, then gets out of the way.
 */
export function Wis() {
  const router = useRouter();
  const s = useLearner();
  const lang = useAppLanguage();
  const { setTheme } = useTheme();
  const voice = APP_LANGUAGES.find((l) => l.code === lang)?.voice ?? "en-GB";
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [heard, setHeard] = useState("");
  const [wake, setWake] = useState(false);
  const [wakeNote, setWakeNote] = useState("");
  const rec = useRef<Rec | null>(null);
  const wakeRec = useRef<Rec | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const supported = Boolean(RecCtor());
  const child = audienceOf(s?.profile) === "child";

  const say = useCallback(
    (reply: string, source?: Line["source"]) => {
      setLines((l) => [...l.slice(-11), { who: "wis", text: reply, source }]);
      if (canSpeak()) {
        setState("speaking");
        speak(reply.slice(0, 600), { accent: voice, rate: child ? 0.92 : 1, label: "Wis", onEnd: () => setState("idle") });
        window.setTimeout(() => setState((x) => (x === "speaking" ? "idle" : x)), Math.min(30000, 1500 + reply.length * 70));
      } else setState("idle");
    },
    [voice, child],
  );

  const close = useCallback(() => {
    setOpen(false);
    rec.current?.abort();
    stopSpeech();
    setState("idle");
    window.setTimeout(() => opener.current?.focus?.(), 0);
  }, []);

  const ask = useCallback(
    async (question: string, topic?: string) => {
      setState("thinking");
      try {
        const r = await fetch("/api/assistant", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: [{ role: "user", content: question }], name: "Wis", search: true, learner: { name: s?.profile?.name, ageGroup: s?.profile?.ageGroup, language: lang } }),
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
          let source: Line["source"];
          try {
            const list = JSON.parse(src ?? "[]") as { url: string; title: string }[];
            if (list[0]) source = { title: list[0].title, url: list[0].url };
          } catch {}
          if (clean) return say(clean, source);
        }
      } catch {}
      // No AI switched on: a short encyclopedia summary, with its source.
      const q = (topic ?? question).replace(/[?.!]+$/, "").trim();
      const wikiLang = ["en", "hi", "ml", "ta", "te", "bn", "mr", "gu", "kn", "pa", "ur", "ar", "es", "fr", "de", "pt", "zh", "ja", "ko", "ru", "tr", "id", "vi", "th", "fa", "sw", "it", "nl", "pl", "uk", "ms"].includes(lang) ? lang : "en";
      try {
        const r = await fetch(`https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`);
        if (r.ok) {
          const j = (await r.json()) as { extract?: string; title?: string; content_urls?: { desktop?: { page?: string } }; type?: string };
          if (j.extract && j.type !== "disambiguation") {
            const short = j.extract.split(/(?<=[.!?।])\s+/).slice(0, 3).join(" ");
            return say(short, { title: `Wikipedia: ${j.title}`, url: j.content_urls?.desktop?.page ?? `https://${wikiLang}.wikipedia.org` });
          }
        }
      } catch {}
      say("I can't answer that one yet. Questions like this need Wisdawn AI, which the owner switches on. I can still open features, switch courses, change the time of day and tell you the time anywhere.");
    },
    [lang, s?.profile?.name, s?.profile?.ageGroup, say],
  );

  const act = useCallback(
    (raw: string) => {
      const q = raw.trim();
      if (!q) return;
      setLines((l) => [...l.slice(-11), { who: "you", text: q }]);
      const a: WisAction = understand(q);
      const now = new Date();
      const locale = APP_LANGUAGES.find((l) => l.code === lang)?.voice ?? "en-GB";
      switch (a.kind) {
        case "time":
          return say(a.zone ? `It's ${formatTime(now, a.zone, locale)} in ${a.city ? a.city.replace(/\b\w/g, (c) => c.toUpperCase()) : "that city"}.` : `It's ${formatTime(now, undefined, locale)}.`);
        case "date":
          return say(`Today is ${formatDate(now, locale)}.`);
        case "go":
          router.push(a.href);
          say(`Opening ${a.label}.`);
          return void window.setTimeout(close, 1400);
        case "phase":
          setTheme(a.to);
          say(a.to === "auto" ? "Following the real time of day again." : a.to === "dark" || a.to === "light" ? `${a.to === "dark" ? "Dark" : "Light"} look on.` : `Here comes the ${a.to}.`);
          return void window.setTimeout(close, 1800);
        case "course": {
          const c = courses.find((x) => x.id === a.id);
          if (c) switchCourse(c.id, learnHref(c));
          say(`Switching to ${a.name}.`);
          return void window.setTimeout(close, 1200);
        }
        case "language":
          setAppLanguage(a.code);
          return say(`Wisdawn is now in ${a.name}.`);
        case "music":
          setAmbient({ on: a.on });
          return say(a.on ? "Playing calm music." : "Music off.");
        case "focus":
          startFocus(a.minutes);
          say(`Focus timer: ${a.minutes} minutes. You'll see it on the Dynamic Island.`);
          return void window.setTimeout(close, 1600);
        case "stop-focus":
          stopFocus();
          return say("Focus timer stopped.");
        case "help":
          return say(WIS_HELP);
        case "bye":
          say(child ? "See you soon!" : "Okay.");
          return void window.setTimeout(close, 700);
        case "ask":
          return void ask(a.question, a.topic);
      }
    },
    [ask, child, close, lang, router, say, setTheme],
  );

  const listen = useCallback(() => {
    const C = RecCtor();
    if (!C) return say("Voice isn't available in this browser. You can type to me instead.");
    wakeRec.current?.abort();
    stopSpeech();
    const r = new C();
    r.lang = voice;
    r.continuous = false;
    r.interimResults = true;
    let final = "";
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) final += res[0].transcript;
        else interim += res[0].transcript;
      }
      setHeard((final + interim).trim());
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed") say("I need your permission to use the microphone. You can allow it in your browser's site settings.");
      setState("idle");
    };
    r.onend = () => {
      setHeard("");
      if (final.trim()) act(final);
      else setState((x) => (x === "listening" ? "idle" : x));
    };
    rec.current = r;
    setState("listening");
    try {
      r.start();
    } catch {
      setState("idle");
    }
  }, [act, say, voice]);

  // Open from anywhere: menu items, the Control Center, Alt+W.
  useEffect(() => {
    const onOpen = (e: Event) => {
      opener.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      const p = (e as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (p) window.setTimeout(() => act(p), 250);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "w" || e.key === "W" || e.code === "KeyW")) {
        e.preventDefault();
        opener.current = document.activeElement as HTMLElement | null;
        setOpen((o) => !o);
      }
    };
    window.addEventListener("wisdawn:wis-open", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wisdawn:wis-open", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [act]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    if (!lines.length) {
      const hour = new Date().getHours();
      const hi = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
      window.setTimeout(() => setLines([{ who: "wis", text: `${hi}${s?.profile?.name ? `, ${s.profile.name.split(" ")[0]}` : ""}. What can I do for you?` }]), 0);
    }
    window.setTimeout(() => input.current?.focus(), 60);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, lines.length, s?.profile?.name]);

  // "Hey Wis": an opt-in background listener (shown by a small dot), restarted when the browser stops it.
  useEffect(() => {
    try {
      const on = localStorage.getItem(WAKE_KEY) === "on";
      if (on) window.setTimeout(() => setWake(true), 0);
    } catch {}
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
    const run = () => {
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
            const rest = said.slice((m.index ?? 0) + m[0].length).trim();
            opener.current = document.activeElement as HTMLElement | null;
            setOpen(true);
            if (rest.length > 2) window.setTimeout(() => act(rest), 250);
            else window.setTimeout(() => listen(), 450);
          }
        }
      };
      r.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          stopped = true;
          setWake(false);
          setWakeNote("The microphone is blocked for Wisdawn, so 'Hey Wis' is off.");
        }
      };
      r.onend = () => {
        if (!stopped) window.setTimeout(run, 400);
      };
      wakeRec.current = r;
      try {
        r.start();
      } catch {}
    };
    run();
    const vis = () => !document.hidden && !wakeRec.current && run();
    document.addEventListener("visibilitychange", vis);
    return () => {
      stopped = true;
      wakeRec.current?.abort();
      wakeRec.current = null;
      document.removeEventListener("visibilitychange", vis);
    };
  }, [wake, open, voice, act, listen]);
  const toggleWake = () => {
    const next = !wake;
    setWake(next);
    setWakeNote(next ? "Listening for \"Hey Wis\". Your browser turns speech into text; Chrome does this on Google's servers." : "");
    try {
      localStorage.setItem(WAKE_KEY, next ? "on" : "off");
    } catch {}
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    act(text);
    setText("");
  };

  return (
    <>
      {wake && !open ? (
        <button type="button" onClick={() => setOpen(true)} title="Wis is listening for &quot;Hey Wis&quot;. Click to open." aria-label="Wis is listening for Hey Wis. Open Wis" className="fixed bottom-[calc(86px+env(safe-area-inset-bottom))] left-3 z-[60] size-3 rounded-full bg-[radial-gradient(circle,#b9a6ff,#6d4dff)] shadow-[0_0_10px_3px_rgba(140,110,255,0.6)] lg:bottom-4" />
      ) : null}
      <AnimatePresence>
        {open ? (
          <motion.div key="wis" className="fixed inset-0 z-[90] flex flex-col items-center justify-end p-3 pb-[calc(12px+env(safe-area-inset-bottom))]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" aria-label="Close Wis" onClick={close} className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_100%,rgba(30,10,80,0.55),rgba(5,5,20,0.25))] backdrop-blur-[2px]" />
            <motion.div initial={{ y: 60, scale: 0.6, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 40, scale: 0.7, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="relative mb-3">
              <Orb state={state} />
            </motion.div>
            <motion.section
              role="dialog"
              aria-label="Wis, your assistant"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.04 }}
              className="relative w-full max-w-[600px] rounded-[30px] border border-white/12 bg-[#0d0a24]/82 p-4 text-white shadow-[0_30px_80px_-20px_rgba(60,30,180,0.6)] backdrop-blur-2xl"
            >
              <div className="mb-2 flex items-center gap-2">
                <p className="font-display text-h3 font-[750] tracking-tight">Wis</p>
                <span className="text-caption font-semibold text-white/55">{state === "listening" ? "Listening…" : state === "thinking" ? "Thinking…" : state === "speaking" ? "Speaking" : "Ask or tell me anything"}</span>
                <button
                  type="button"
                  onClick={toggleWake}
                  disabled={!supported}
                  aria-pressed={wake}
                  title={supported ? "Say “Hey Wis” to call me" : "Voice isn't available in this browser"}
                  className={cn("ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-caption font-bold disabled:opacity-40", wake ? "bg-white text-[#2a1a6e]" : "bg-white/10")}
                >
                  {wake ? <Ear className="size-4" aria-hidden /> : <EarOff className="size-4" aria-hidden />} Hey Wis
                </button>
                <button type="button" aria-label="Close" onClick={close} className="grid size-9 place-items-center rounded-full bg-white/10">
                  <X className="size-4" aria-hidden />
                </button>
              </div>
              {wakeNote ? <p className="mb-2 rounded-xl bg-white/8 px-3 py-2 text-caption text-white/75">{wakeNote}</p> : null}
              <div className="grid max-h-[36vh] gap-2 overflow-y-auto pr-1" aria-live="polite">
                {lines.map((l, i) => (
                  <div key={i} className={cn("max-w-[88%] rounded-2xl px-3.5 py-2.5 text-small leading-relaxed", l.who === "you" ? "ml-auto bg-[linear-gradient(135deg,#7b5cff,#4a35d8)]" : "bg-white/8")}>
                    {l.text}
                    {l.source ? (
                      <a href={l.source.url} target="_blank" rel="noreferrer" className="mt-1 block text-caption font-bold text-[#b9a6ff] underline">
                        {l.source.title}
                      </a>
                    ) : null}
                  </div>
                ))}
                {heard ? <div className="ml-auto max-w-[88%] rounded-2xl bg-white/12 px-3.5 py-2.5 text-small italic text-white/80">{heard}</div> : null}
              </div>
              {lines.length <= 1 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["What time is it in Dubai?", "Turn into evening", "Go to reels", "Take me to the ocean", "What is a black hole?"].map((c) => (
                    <button key={c} type="button" onClick={() => act(c)} className="h-8 rounded-full bg-white/10 px-3 text-caption font-bold hover:bg-white/16">
                      {c}
                    </button>
                  ))}
                </div>
              ) : null}
              <form onSubmit={submit} className="mt-3 flex items-center gap-2">
                <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type to Wis" aria-label="Message to Wis" className="h-12 min-w-0 flex-1 rounded-full border border-white/12 bg-white/8 px-4 font-semibold text-white outline-none placeholder:text-white/40 focus:border-white/40" />
                <button type="button" onClick={listen} aria-label={state === "listening" ? "Listening" : "Talk to Wis"} disabled={!supported} className={cn("grid size-12 place-items-center rounded-full disabled:opacity-40", state === "listening" ? "bg-[#ff4d6d]" : "bg-white/12")}>
                  <Mic className="size-5" aria-hidden />
                </button>
                <button aria-label="Send" className="grid size-12 place-items-center rounded-full bg-white text-[#2a1a6e]">
                  <Send className="size-5" aria-hidden />
                </button>
              </form>
              <p className="mt-2 text-center text-[11px] text-white/40">Alt + W opens Wis anywhere</p>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

/** The living orb: glowing plasma that breathes when idle, swells while listening and ripples while speaking. */
function Orb({ state }: { state: "idle" | "listening" | "thinking" | "speaking" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef(state);
  useEffect(() => {
    st.current = state;
  }, [state]);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const S = 132;
    c.width = S * dpr;
    c.height = S * dpr;
    g.scale(dpr, dpr);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const blobs = [
      { c: "rgba(123,92,255,0.9)", r: 34, sx: 0.9, sy: 1.3, p: 0 },
      { c: "rgba(0,200,255,0.75)", r: 30, sx: 1.4, sy: 0.8, p: 2 },
      { c: "rgba(255,90,170,0.7)", r: 28, sx: 1.1, sy: 1.6, p: 4 },
      { c: "rgba(140,255,220,0.55)", r: 22, sx: 1.8, sy: 1.1, p: 1 },
    ];
    let raf = 0;
    let level = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      const want = st.current === "listening" ? 0.75 + 0.25 * Math.sin(t * 9) : st.current === "speaking" ? 0.55 + 0.45 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1)) : st.current === "thinking" ? 0.4 : 0.15;
      level += (want - level) * 0.12;
      g.clearRect(0, 0, S, S);
      const cx = S / 2;
      const cy = S / 2;
      const R = 40 + level * 10;
      const halo = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.6);
      halo.addColorStop(0, "rgba(120,90,255,0.35)");
      halo.addColorStop(1, "rgba(120,90,255,0)");
      g.fillStyle = halo;
      g.fillRect(0, 0, S, S);
      g.save();
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = "#120a3a";
      g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = "lighter";
      const speed = st.current === "thinking" ? 2.2 : 1;
      for (const b of blobs) {
        const x = cx + Math.sin(t * 0.7 * b.sx * speed + b.p) * R * 0.45;
        const y = cy + Math.cos(t * 0.6 * b.sy * speed + b.p) * R * 0.45;
        const rr = b.r * (1 + level * 0.35);
        const gr = g.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, b.c);
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr;
        g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      g.restore();
      // glass rim and highlight
      g.globalCompositeOperation = "source-over";
      g.lineWidth = 1.5;
      g.strokeStyle = "rgba(255,255,255,0.35)";
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();
      const hl = g.createRadialGradient(cx - R * 0.35, cy - R * 0.45, 0, cx - R * 0.35, cy - R * 0.45, R * 0.6);
      hl.addColorStop(0, "rgba(255,255,255,0.45)");
      hl.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = hl;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} style={{ width: 132, height: 132 }} aria-hidden />;
}
