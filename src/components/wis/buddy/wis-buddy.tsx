"use client";

import "./wis-buddy.css";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, type Transition } from "motion/react";
import { ArrowRight, ArrowUp, CalendarCheck, Lightbulb, ListChecks, Mic, Minus, X, type LucideIcon } from "lucide-react";
import { openWis } from "@/components/wis/wis";
import type { BuddyLine } from "@/data/wis-buddy-demo";
import { BuddyOrb, ThinkingDots, VoiceBars, type BuddyMood } from "./buddy-orb";

export type BuddyView = "closed" | "welcome" | "expanded";
export type { BuddyMood };

const SPRING: Transition = { type: "spring", stiffness: 260, damping: 26, mass: 0.9 };
const FADE: Transition = { duration: 0.32, ease: [0.22, 1, 0.36, 1] };

type Chip = { label: string; icon: LucideIcon; run: "explain" | "quiz" | "plan" | "speak" };
const CHIPS: Chip[] = [
  { label: "Explain simply", icon: Lightbulb, run: "explain" },
  { label: "Quiz me", icon: ListChecks, run: "quiz" },
  { label: "Make a plan", icon: CalendarCheck, run: "plan" },
  { label: "Practice speaking", icon: Mic, run: "speak" },
];

const STATUS: Record<BuddyMood, string> = {
  idle: "Ready when you are",
  thinking: "Thinking",
  speaking: "Speaking",
  listening: "Listening",
  celebrating: "Well done!",
};

/**
 * WIS, the learning buddy widget. Closed, it is a glowing orb button in the corner; it opens with a spring into a
 * welcome card ("Hi, I'm WIS"), and "Let's learn" grows it into the full widget with quick actions and a task box.
 * What you ask is handed to Wis (the real assistant), so nothing here pretends to answer on its own.
 *
 * `floating` puts it in the page corner with its launcher and backdrop. Without it (the design preview), it sits
 * inline and `view`, `mood` and `lines` set what it shows.
 */
export function WisBuddy({
  floating = false,
  view: fixedView,
  mood: fixedMood,
  lines,
  className,
}: {
  floating?: boolean;
  view?: BuddyView;
  mood?: BuddyMood;
  lines?: BuddyLine[];
  className?: string;
}) {
  const router = useRouter();
  const uid = useId();
  const [ownView, setView] = useState<BuddyView>("closed");
  const [ownMood, setMood] = useState<BuddyMood>("idle");
  const view = fixedView ?? ownView;
  const mood = fixedMood ?? ownMood;
  const [text, setText] = useState("");
  const [hover, setHover] = useState(false);
  const [tap, setTap] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const cta = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const go = useCallback(
    (v: BuddyView) => {
      if (fixedView) return;
      setView(v);
      if (v === "closed") {
        setMood("idle");
        window.setTimeout(() => launcher.current?.focus(), 60);
      }
    },
    [fixedView],
  );

  // Focus moves into the widget when it opens: the button on the welcome card, the task box when expanded.
  useEffect(() => {
    if (!floating) return;
    if (view === "welcome") window.setTimeout(() => cta.current?.focus(), 80);
    if (view === "expanded") window.setTimeout(() => input.current?.focus(), 120);
  }, [view, floating]);

  // Other parts of Wisdawn can make WIS react (a finished lesson can set "celebrating", for example).
  useEffect(() => {
    if (!floating) return;
    const onMood = (e: Event) => {
      const m = (e as CustomEvent<{ mood?: BuddyMood }>).detail?.mood;
      if (!m) return;
      setMood(m);
      if (m === "celebrating") window.setTimeout(() => setMood((x) => (x === "celebrating" ? "idle" : x)), 3200);
    };
    const onWis = () => setView("closed");
    window.addEventListener("wisdawn:wis-buddy", onMood);
    window.addEventListener("wisdawn:wis-open", onWis);
    return () => {
      window.removeEventListener("wisdawn:wis-buddy", onMood);
      window.removeEventListener("wisdawn:wis-open", onWis);
    };
  }, [floating]);

  /** Hands the request to Wis after a short thinking moment, and folds the widget away. */
  const handOff = (prompt: string | undefined, corner: boolean) => {
    if (fixedView) return;
    setMood(prompt ? "thinking" : "listening");
    later(() => {
      openWis(prompt, corner);
      setText("");
      go("closed");
    }, prompt ? 850 : 650);
  };

  const onChip = (c: Chip) => {
    if (fixedView) return;
    if (c.run === "explain") {
      setText("Explain simply: ");
      window.setTimeout(() => {
        const el = input.current;
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      }, 0);
    } else if (c.run === "quiz") handOff("Quiz me on what I'm learning now, one question at a time.", true);
    else if (c.run === "plan") handOff("Make me a simple study plan for this week, based on my courses.", true);
    else {
      setMood("listening");
      later(() => {
        go("closed");
        router.push("/speak");
      }, 500);
    }
  };

  const submit = () => {
    const t = text.trim();
    if (!t || t === "Explain simply:") return;
    handOff(t, true);
  };

  // Tab stays inside the open widget; Escape closes it.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!floating) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      go("closed");
      return;
    }
    if (e.key !== "Tab" || !card.current) return;
    const f = Array.from(card.current.querySelectorAll<HTMLElement>("button:not([disabled]), input, a[href]"));
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // The welcome button leans towards the pointer.
  const magnet = (e: RPointerEvent<HTMLButtonElement>) => {
    const b = e.currentTarget;
    const r = b.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    b.style.transform = `translate(${(dx * 0.18).toFixed(1)}px, ${(dy * 0.3).toFixed(1)}px) scale(1.03)`;
  };
  const unmagnet = (e: RPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "";
  };

  const ripple = (e: RPointerEvent<HTMLButtonElement>) => {
    const b = e.currentTarget;
    const r = b.getBoundingClientRect();
    const s = document.createElement("span");
    s.className = "wb-ripple";
    s.style.left = `${e.clientX - r.left}px`;
    s.style.top = `${e.clientY - r.top}px`;
    b.appendChild(s);
    window.setTimeout(() => s.remove(), 620);
  };

  const layoutId = `wis-buddy-${uid}`;
  const open = view !== "closed";
  const stage = mood !== "idle" && !lines?.length;

  const body = (
    <AnimatePresence mode="popLayout" initial={false}>
      {view === "closed" ? (
        <motion.button
          key="closed"
          ref={launcher}
          layoutId={layoutId}
          type="button"
          className="wb-launch"
          onClick={() => {
            setTap((n) => n + 1);
            go("welcome");
          }}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          transition={SPRING}
          style={{ borderRadius: 999 }}
          aria-label="Open WIS, your learning buddy"
          aria-expanded={false}
        >
          <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={FADE}>
            <BuddyOrb size={50} mood={mood} happy={hover} tap={tap} sparkles={false} />
          </motion.span>
        </motion.button>
      ) : view === "welcome" ? (
        <motion.div
          key="welcome"
          ref={card}
          layoutId={layoutId}
          role={floating ? "dialog" : undefined}
          aria-modal={floating ? true : undefined}
          aria-label="WIS, your learning buddy"
          onKeyDown={onKey}
          className="wb-card"
          style={{ width: "min(340px, calc(100vw - 32px))", borderRadius: 32 }}
          transition={SPRING}
        >
          <span className="wb-fill" aria-hidden />
          <span className="wb-rim" aria-hidden />
          <div className="wb-inner flex flex-col items-center px-6 pb-7 pt-6 text-center">
            <span className="wb-beam" aria-hidden />
            {floating ? (
              <button type="button" className="wb-icon-btn absolute right-4 top-4 !size-9" onClick={() => go("closed")} aria-label="Close WIS">
                <X className="size-4" aria-hidden />
              </button>
            ) : null}
            <motion.button
              type="button"
              className="relative mt-5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
              onClick={() => setTap((n) => n + 1)}
              onPointerEnter={() => setHover(true)}
              onPointerLeave={() => setHover(false)}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...SPRING, delay: 0.05 }}
              aria-label="Say hello to WIS"
            >
              <BuddyOrb size={150} mood={mood} happy={hover} tap={tap} />
            </motion.button>
            <motion.h2 className="wb-title mt-6 text-[34px]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE, delay: 0.14 }}>
              Hi, I&apos;m WIS
            </motion.h2>
            <motion.p className="wb-soft mt-2 text-[16px] font-semibold" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE, delay: 0.2 }}>
              Your learning buddy.
            </motion.p>
            <motion.div className="mt-7" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE, delay: 0.28 }}>
              <button ref={cta} type="button" className="wb-cta" onPointerMove={magnet} onPointerLeave={unmagnet} onClick={() => go("expanded")}>
                Let&apos;s learn
                <ArrowRight className="wb-arrow size-[18px]" strokeWidth={2.6} aria-hidden />
              </button>
            </motion.div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="expanded"
          ref={card}
          layoutId={layoutId}
          role={floating ? "dialog" : undefined}
          aria-modal={floating ? true : undefined}
          aria-label="WIS, your learning buddy"
          onKeyDown={onKey}
          className="wb-card"
          style={{ width: "min(420px, calc(100vw - 32px))", borderRadius: 32 }}
          transition={SPRING}
        >
          <span className="wb-fill" aria-hidden />
          <span className="wb-rim" aria-hidden />
          <div className="wb-inner flex max-h-[min(600px,calc(100dvh-120px))] flex-col p-5 sm:p-6">
            <motion.header className="flex items-center gap-3" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE, delay: 0.08 }}>
              <BuddyOrb size={44} mood={stage ? "idle" : mood} sparkles={false} follow={!stage} />
              <span className="min-w-0 flex-1">
                <span className="wb-title block text-[19px]">WIS</span>
                <span className="wb-soft flex items-center gap-1.5 text-[13px] font-semibold" aria-live="polite">
                  <span className={`size-1.5 rounded-full ${mood === "celebrating" ? "bg-[#F5C451]" : "bg-[#34D399]"}`} aria-hidden />
                  {STATUS[mood]}
                </span>
              </span>
              {floating ? (
                <>
                  <button type="button" className="wb-icon-btn" onClick={() => go("welcome")} aria-label="Minimise WIS">
                    <Minus className="size-4" aria-hidden />
                  </button>
                  <button type="button" className="wb-icon-btn" onClick={() => go("closed")} aria-label="Close WIS">
                    <X className="size-4" aria-hidden />
                  </button>
                </>
              ) : (
                <span className="wb-icon-btn" aria-hidden>
                  <Minus className="size-4" />
                </span>
              )}
            </motion.header>

            <div className="wb-msgs mt-5 min-h-0 flex-1 overflow-y-auto">
              {lines?.length ? (
                <ul className="grid gap-3 pb-1">
                  {lines.map((l, i) => (
                    <motion.li
                      key={i}
                      className={`flex items-end gap-2 ${l.from === "me" ? "justify-end" : ""}`}
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ ...SPRING, delay: 0.1 + i * 0.08 }}
                    >
                      {l.from === "wis" ? <BuddyOrb size={28} mood={i === lines.length - 1 ? mood : "idle"} sparkles={false} follow={false} /> : null}
                      <p className={`max-w-[80%] px-4 py-2.5 text-[15px] font-semibold leading-snug ${l.from === "wis" ? "wb-msg-wis text-[#E4E8FF]" : "wb-msg-me text-white"}`}>{l.text}</p>
                    </motion.li>
                  ))}
                  {mood === "thinking" || mood === "speaking" ? (
                    <motion.li className="flex items-end gap-2" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, delay: 0.1 + lines.length * 0.08 }}>
                      <BuddyOrb size={28} mood={mood} sparkles={false} follow={false} />
                      <span className="wb-msg-wis inline-flex h-11 items-center px-4">{mood === "thinking" ? <ThinkingDots /> : <VoiceBars />}</span>
                    </motion.li>
                  ) : null}
                </ul>
              ) : stage ? (
                <motion.div className="flex flex-col items-center py-4 text-center" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={SPRING}>
                  <BuddyOrb size={128} mood={mood} />
                  <p className="wb-title mt-5 text-[22px]">
                    {mood === "thinking" ? "Thinking it through…" : mood === "speaking" ? "Here's what I found" : mood === "listening" ? "I'm listening" : "You did it!"}
                  </p>
                  <div className="mt-3 h-7">{mood === "thinking" ? <ThinkingDots /> : mood === "speaking" || mood === "listening" ? <VoiceBars /> : null}</div>
                </motion.div>
              ) : (
                <>
                  <motion.h2 className="wb-title text-[28px] sm:text-[30px]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE, delay: 0.12 }}>
                    What are we learning today?
                  </motion.h2>
                  <motion.div
                    className="mt-5 grid grid-cols-2 gap-2.5"
                    initial="hide"
                    animate="show"
                    variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } } }}
                  >
                    {CHIPS.map((c) => (
                      <motion.button
                        key={c.label}
                        type="button"
                        className="wb-chip justify-start"
                        variants={{ hide: { opacity: 0, scale: 0.8, y: 8 }, show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 420, damping: 22 } } }}
                        onPointerDown={ripple}
                        onClick={() => onChip(c)}
                      >
                        <c.icon className="size-[17px]" aria-hidden />
                        <span className="truncate">{c.label}</span>
                      </motion.button>
                    ))}
                  </motion.div>
                </>
              )}
            </div>

            <motion.form
              className="mt-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...FADE, delay: 0.3 }}
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <label className="wb-field">
                <span className="sr-only">Give WIS a task</span>
                <input ref={input} className="wb-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Give WIS a task…" maxLength={500} enterKeyHint="send" autoComplete="off" />
                <AnimatePresence mode="popLayout" initial={false}>
                  {text.trim() && text.trim() !== "Explain simply:" ? (
                    <motion.button key="send" type="submit" className="wb-send" initial={{ scale: 0.5, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 26 }} aria-label="Send to WIS">
                      <ArrowUp className="size-[19px]" strokeWidth={2.6} aria-hidden />
                    </motion.button>
                  ) : (
                    <motion.button
                      key="mic"
                      type="button"
                      className="wb-mic"
                      data-on={mood === "listening" ? "1" : "0"}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 26 }}
                      onClick={() => handOff(undefined, false)}
                      aria-label="Talk to WIS"
                    >
                      <Mic className="size-[18px]" aria-hidden />
                    </motion.button>
                  )}
                </AnimatePresence>
              </label>
            </motion.form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!floating) return <div className={`wb ${className ?? ""}`}>{body}</div>;
  return (
    <div className="wb">
      <AnimatePresence>
        {open ? (
          <motion.div key="backdrop" className="wb-backdrop z-[55]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={FADE} onClick={() => go("closed")} aria-hidden>
            <span className="wb-blob" style={{ right: "-6%", bottom: "-10%", width: 420, height: 420, background: "#4F46E5", "--t": "24s", "--dx": "-80px", "--dy": "-60px" } as CSSProperties} />
            <span className="wb-blob" style={{ right: "18%", bottom: "20%", width: 300, height: 300, background: "#7C3AED", "--t": "19s", "--dx": "70px", "--dy": "40px" } as CSSProperties} />
            <span className="wb-blob" style={{ right: "4%", bottom: "38%", width: 240, height: 240, background: "#0EA5E9", "--t": "28s", "--dx": "-50px", "--dy": "70px" } as CSSProperties} />
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 z-[56] flex flex-col items-end sm:right-5 lg:bottom-6 lg:right-6">{body}</div>
    </div>
  );
}
