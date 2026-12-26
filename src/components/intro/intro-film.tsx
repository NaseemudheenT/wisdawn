"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { BookOpen, CalendarClock, Flame, Timer, Gamepad2, Mic, MonitorPlay, Music, PenLine, Play, Shield, SkipForward, Users, Video, Volume2, VolumeX, X } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import { cn } from "@/lib/cn";
import { useActiveCourse } from "@/lib/active-course";
import { courses } from "@/lib/courses";
import { WisOrb } from "@/components/wis/orb";
import { CosmicLogo } from "./cosmic-logo";
import { PlaceSkyline } from "@/components/art/world";
import { DREAMS, HOBBIES } from "@/components/setup/about-pickers";
import { ambientSetting, setAmbient } from "@/components/studio/ambient";
import { speak, stopSpeech as stopSpeaking } from "@/lib/speech";

/**
 * The Wisdawn intro film: shown once to every new learner after setup (and any time from Settings). Ten short
 * scenes, one after another, walk through the whole of Wisdawn, made for this learner (their name, course, world,
 * interests and dream), in silence with an optional narrator (no music). Tap the sides to go back or forward, hold
 * to pause, or skip. It is an animated film made in the app, not a downloaded video, so it is instant and private.
 */

export const INTRO_KEY = "wisdawn-intro-seen";
const SCENE_MS = 6200;

type Scene = { id: string; title: string; line: string; say: string; art: ReactNode; tone: [string, string]; ms?: number };

export function IntroFilm() {
  const router = useRouter();
  const s = useLearner();
  const course = useActiveCourse();
  const p = s?.profile;
  const first = p?.name?.split(" ")[0] ?? "friend";
  const hobbies = (p?.about?.hobbies ?? []).map((h) => HOBBIES.find((x) => x.id === h)?.label ?? h);
  const dream = DREAMS.find((d) => d.id === p?.about?.dream)?.label ?? p?.about?.dreamWords;
  const place = p?.about?.institution?.name;
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [voice, setVoice] = useState(true);
  const prevMusic = useRef<ReturnType<typeof ambientSetting> | null>(null);
  const spot = useRef<HTMLDivElement>(null);
  // The greeting follows the learner's own clock, so it is worked out in the browser.
  const [greeting, setGreeting] = useState("Hello");
  useEffect(() => {
    const t = window.setTimeout(() => {
      const h = new Date().getHours();
      setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const scenes: Scene[] = [
    {
      id: "hello",
      title: `${greeting}, ${first}`,
      line: "Welcome to Wisdawn: your world of learning, made for you.",
      say: `${greeting}, ${first}. Welcome to Wisdawn, your world of learning, made for you.`,
      tone: ["#6d5cff", "#0a0b2e"],
      ms: 8600,
      art: <Opening spot={spot} />,
    },
    {
      id: "world",
      title: course.name,
      line: course.env === "space" ? "You learn among the stars, above a glowing Earth." : course.env === "ocean" ? "You learn under the sea, in clear blue water." : `You learn in ${course.country}, in a living city with real sky and weather.`,
      say: `Your course is ${course.name}. ${course.env === "space" ? "You learn among the stars." : course.env === "ocean" ? "You learn under the sea." : `You learn in ${course.country}, with a real sky and weather.`}`,
      tone: ["#3a6bff", "#0b1240"],
      art: <CourseWorld />,
    },
    {
      id: "wis",
      title: "Meet Wis",
      line: "Ask anything, any time. Say “Hey Wis”, or tap Wis in the top bar. Wis teaches, explains, opens anything and helps with homework.",
      say: "Meet Wis, your own AI. Ask anything, any time. Say hey Wis, and Wis will teach you, explain anything, and help with your homework.",
      tone: ["#6a4cff", "#0a0828"],
      art: (
        <div className="grid place-items-center">
          <WisOrb state="speaking" size={220} />
        </div>
      ),
    },
    {
      id: "learn",
      title: "Lessons that really teach",
      line: "Short lessons that teach, then practice, speaking, games and quests. Every step earns XP and keeps your streak alive.",
      say: "Short lessons that really teach, then practice, speaking, games and quests.",
      tone: ["#1fbf8f", "#0a2a3a"],
      art: <Tiles items={[["Lessons", BookOpen], ["Practice", Gamepad2], ["Speaking", Mic], ["Quests", Shield]]} />,
    },
    {
      id: "desk",
      title: "Your Study Desk",
      line: "Bring homework, essays and projects from school or university. Write, draw, scan your handwriting, print or download.",
      say: "Your Study Desk holds your homework, essays and projects. Write, draw, scan your handwriting, and print.",
      tone: ["#9fb3ff", "#141a3a"],
      art: <Paper />,
    },
    {
      id: "read",
      title: "Read and watch",
      line: `A library and reels made from your ${course.name} lessons, so everything you see teaches you something.`,
      say: `A library and reels made from your ${course.name} lessons.`,
      tone: ["#e0a64a", "#3a2310"],
      art: <Tiles items={[["Library", BookOpen], ["WisWatch", MonitorPlay], ["WisMusic", Music], ["Focus", CalendarClock]]} />,
    },
    {
      id: "people",
      title: "Your people",
      line: "The Common Room keeps friends, groups, chats, calls and meetings in one place. Your Wisdawn ID card is your key: scan it to add friends and join meetings safely.",
      say: "In the Common Room, your friends, groups, chats, calls and meetings live in one place. Your Wisdawn I D card is your key.",
      tone: ["#4fd1ff", "#2a0e2a"],
      art: <Tiles items={[["Friends", Users], ["Calls", Video], ["Groups", Users], ["Safe", Shield]]} />,
    },
    {
      id: "island",
      title: "Always in reach",
      line: "The Dynamic Island shows what's live: your timer, music, the next lesson. The Control Center holds music, focus, sky and your background.",
      say: "The Dynamic Island shows what is live, and the Control Center holds music, focus and your background.",
      tone: ["#45e0d8", "#08243a"],
      art: <Island />,
    },
    {
      id: "you",
      title: "Built around you",
      line: [hobbies.length ? `Wis knows you love ${hobbies.slice(0, 3).join(", ").toLowerCase()}` : "Wis learns what you love", dream ? ` and dream of being ${/^[aeiou]/i.test(dream) ? "an" : "a"} ${dream.toLowerCase()}` : "", place ? `, at ${place}` : "", "."].join(""),
      say: [hobbies.length ? `Wis knows you love ${hobbies.slice(0, 3).join(", ")}` : "Wis learns what you love", dream ? `, and that you dream of being ${dream}` : "", "."].join(""),
      tone: ["#ffd36b", "#4a2a0a"],
      art: <Chips items={[...hobbies.slice(0, 5), dream ?? "", place ?? ""].filter(Boolean)} />,
    },
    {
      id: "ready",
      title: "Your Wisdawn is ready",
      line: "Everything is yours to explore. Let's begin.",
      say: `Your Wisdawn is ready, ${first}. Let's begin.`,
      tone: ["#7a5cff", "#120a3a"],
      art: <Finale first={first} />,
    },
  ];

  const done = useCallback(() => {
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {}
    stopSpeaking();
    if (prevMusic.current?.on) setAmbient({ on: true });
    prevMusic.current = null;
    router.push("/home");
  }, [router]);

  const sceneMs = scenes[i]?.ms ?? SCENE_MS;
  // advance through the scenes
  useEffect(() => {
    if (!started || paused) return;
    const t = window.setTimeout(() => (i < scenes.length - 1 ? setI(i + 1) : undefined), sceneMs);
    return () => window.clearTimeout(t);
  }, [started, paused, i, scenes.length, sceneMs]);

  // narrate each scene
  useEffect(() => {
    if (!started) return;
    stopSpeaking();
    if (voice) speak(scenes[i].say, { rate: 0.98, label: "Wisdawn intro" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, i, voice]);

  useEffect(() => () => stopSpeaking(), []);

  // The film plays in silence (only the optional narrator speaks): any music that was playing pauses for the film
  // and comes back as it was afterwards.
  const begin = () => {
    prevMusic.current = ambientSetting();
    if (prevMusic.current.on) setAmbient({ on: false });
    setStarted(true);
  };
  useEffect(
    () => () => {
      if (prevMusic.current?.on) setAmbient({ on: true });
    },
    [],
  );

  const sc = scenes[i];
  return (
    <div className="intro-film fixed inset-0 z-[120] overflow-hidden text-white" style={{ background: `radial-gradient(120% 90% at 50% 0%, ${sc.tone[0]}55, transparent 60%), linear-gradient(180deg, ${sc.tone[1]}, #04040f)`, transition: "background 900ms ease" }}>
      <IntroBackdrop a={sc.tone[0]} b={sc.tone[1]} live={started} />
      {!started ? (
        <div className="grid h-full place-items-center p-6 text-center">
          <div className="grid max-w-lg justify-items-center gap-5">
            <WisOrb state="idle" size={140} />
            <h1 className="font-display text-[40px] font-[700] leading-tight">Your Wisdawn intro</h1>
            <p className="text-lead text-white/80">One minute, ten scenes, made for you, {first}. Turn the sound on if you&apos;d like the narrator.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={begin} className="inline-flex h-14 items-center gap-2 rounded-full bg-white px-8 text-lead font-bold text-[#1a1450] shadow-[0_20px_50px_-15px_rgb(255_255_255/0.6)]">
                <Play className="size-5 fill-current" aria-hidden /> Play
              </button>
              <button type="button" onClick={done} className="h-14 rounded-full px-6 font-bold text-white/80 ring-1 ring-white/30 hover:bg-white/10">
                Skip to Wisdawn
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <AnimatePresence>
            {sc.id === "hello" ? (
              <motion.div key="cosmic" className="pointer-events-none absolute inset-0 z-[1]" initial={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.7 }}>
                <CosmicLogo anchor={spot} className="block h-full w-full" />
              </motion.div>
            ) : null}
          </AnimatePresence>
          {/* story-style progress */}
          <div className="absolute inset-x-4 top-4 z-10 flex gap-1.5" aria-hidden>
            {scenes.map((x, k) => (
              <span key={x.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                <span className="block h-full rounded-full bg-white" style={{ width: k < i ? "100%" : k > i ? "0%" : undefined, animation: k === i ? `intro-bar ${x.ms ?? SCENE_MS}ms linear forwards` : undefined, animationPlayState: paused ? "paused" : "running" }} />
              </span>
            ))}
          </div>
          <div className="absolute right-4 top-8 z-10 flex gap-2">
            <button type="button" onClick={() => setVoice((v) => !v)} aria-label={voice ? "Narrator off" : "Narrator on"} className="grid size-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 hover:bg-white/20">
              {voice ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
            </button>
            <button type="button" onClick={done} aria-label="Close the intro" className="grid size-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 hover:bg-white/20">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          {/* tap left or right; hold to pause */}
          <button type="button" aria-label="Previous scene" className="absolute inset-y-0 left-0 z-[5] w-1/4" onClick={() => setI((k) => Math.max(0, k - 1))} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)} />
          <button type="button" aria-label="Next scene" className="absolute inset-y-0 right-0 z-[5] w-1/4" onClick={() => setI((k) => Math.min(scenes.length - 1, k + 1))} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)} />
          <AnimatePresence mode="wait">
            <motion.section
              key={sc.id}
              initial={{ opacity: 0, scale: 1.04, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.98, filter: "blur(6px)" }}
              transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className="grid h-full place-items-center px-6 pb-16 pt-20"
              aria-live="polite"
            >
              <div className="grid w-full max-w-3xl justify-items-center gap-8 text-center">
                <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.8 }} className="grid min-h-[260px] w-full place-items-center">
                  {sc.art}
                </motion.div>
                <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45, duration: 0.7 }} className="font-display text-[clamp(34px,5vw,60px)] font-[700] leading-[1.05]">
                  {sc.title}
                </motion.h2>
                <motion.p initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7, duration: 0.7 }} className="max-w-[46ch] text-[clamp(17px,2vw,22px)] font-semibold leading-snug text-white/85">
                  {sc.line}
                </motion.p>
                {i === scenes.length - 1 ? (
                  <motion.button initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1, type: "spring" }} type="button" onClick={done} className="relative z-10 inline-flex h-14 items-center gap-2 rounded-full bg-white px-9 text-lead font-bold text-[#1a1450]">
                    Start Wisdawn <SkipForward className="size-5" aria-hidden />
                  </motion.button>
                ) : null}
              </div>
            </motion.section>
          </AnimatePresence>
          {i < scenes.length - 1 ? (
            <button type="button" onClick={done} className="absolute bottom-6 right-6 z-10 rounded-full px-5 py-2.5 text-small font-bold text-white/80 ring-1 ring-white/25 hover:bg-white/10">
              Skip intro
            </button>
          ) : null}
        </>
      )}
    </div>
  );

  function CourseWorld() {
    if (course.env)
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/worlds/${course.env}/${course.env === "space" ? "earth" : "reef"}-1600.webp`} alt="" className="h-[300px] w-full max-w-3xl rounded-[28px] object-cover shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]" />
      );
    return (
      <div className="relative h-[280px] w-full max-w-3xl overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#7fb6ff,#cfe3ff)] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]">
        <div className="absolute inset-x-0 bottom-0 h-[220px]">
          <PlaceSkyline place={(courses.find((c) => c.id === course.id)?.scene ?? "london") as Parameters<typeof PlaceSkyline>[0]["place"]} className="block h-full w-full" />
        </div>
      </div>
    );
  }
}

/** The opening's art spot: the full-screen star canvas (in IntroFilm) assembles the word Wisdawn right here. */
function Opening({ spot }: { spot: RefObject<HTMLDivElement | null> }) {
  return <div ref={spot} className="relative h-[clamp(200px,32vh,320px)] w-full max-w-4xl" aria-hidden />;
}

/** The last scene: the Wis orb inside rings of light, with the learner's name. */
function Finale({ first }: { first: string }) {
  return (
    <div className="relative grid size-[300px] place-items-center">
      {[0, 1, 2].map((k) => (
        <motion.span
          key={k}
          aria-hidden
          className="absolute inset-0 rounded-full border border-white/40"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.25], opacity: [0.8, 0] }}
          transition={{ delay: 0.3 + k * 0.7, duration: 2.4, repeat: Infinity, repeatDelay: 0.2, ease: "easeOut" }}
        />
      ))}
      <motion.span aria-hidden className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgb(154_134_255/0.55),transparent_70%)] blur-xl" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 3, repeat: Infinity }} />
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 140, damping: 14 }}>
        <WisOrb state="speaking" size={170} />
      </motion.div>
      <motion.span className="absolute -bottom-2 rounded-full bg-white/12 px-4 py-1.5 text-small font-bold ring-1 ring-white/25 backdrop-blur" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }}>
        Made for {first}
      </motion.span>
    </div>
  );
}

/**
 * Behind every scene: three soft lights in the scene's colours drift slowly, a fine field of stars twinkles, and
 * the edges darken like a cinema screen. Still when the learner prefers reduced motion.
 */
function IntroBackdrop({ a, b, live }: { a: string; b: string; live: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="intro-aurora absolute -left-[20%] -top-[30%] size-[70vmax] rounded-full blur-[90px]" style={{ background: a, opacity: 0.35, transition: "background 1.2s ease" }} />
      <div className="intro-aurora intro-aurora-2 absolute -right-[25%] top-[10%] size-[60vmax] rounded-full blur-[100px]" style={{ background: b, opacity: 0.55, transition: "background 1.2s ease" }} />
      <div className="intro-aurora intro-aurora-3 absolute -bottom-[35%] left-[20%] size-[55vmax] rounded-full blur-[110px]" style={{ background: "#5a5cff", opacity: 0.22 }} />
      <div className={cn("intro-stars absolute inset-0", live && "intro-stars-on")} />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_45%,transparent_55%,rgb(0_0_0/0.55))]" />
    </div>
  );
}

function Tiles({ items }: { items: [string, typeof BookOpen][] }) {
  return (
    <div className="grid w-full max-w-xl grid-cols-2 gap-4 sm:grid-cols-4">
      {items.map(([label, Icon], k) => (
        <motion.div key={label} initial={{ y: 30, opacity: 0, rotateX: 40 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} transition={{ delay: 0.3 + k * 0.18, type: "spring", stiffness: 140, damping: 16 }} className="grid aspect-square place-items-center gap-2 rounded-[26px] bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur-md">
          <Icon className="size-10" aria-hidden />
          <span className="font-bold">{label}</span>
        </motion.div>
      ))}
    </div>
  );
}

function Paper() {
  return (
    <div className="relative h-[260px] w-[min(520px,90vw)] rotate-[-2deg] rounded-[18px] bg-[#fdfaf2] p-8 text-left text-[#1f2340] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] [background-image:repeating-linear-gradient(transparent_0_31px,#dfe6f5_31px_32px)]">
      <motion.p className="font-serif-book text-[22px] leading-[32px]" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ delay: 0.4, duration: 2.4, ease: "linear" }}>
        My essay: why the ocean matters
      </motion.p>
      <motion.p className="font-serif-book text-[18px] leading-[32px] text-[#1f2340]/80" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ delay: 2.6, duration: 2.4, ease: "linear" }}>
        The ocean makes half the oxygen we breathe…
      </motion.p>
      <PenLine className="absolute bottom-6 right-8 size-10 text-[#3a4fb8]" aria-hidden />
    </div>
  );
}

function Island() {
  const items: [typeof Timer, string][] = [[Timer, "Focus 24:59"], [Music, "Wisdawn calm"], [BookOpen, "Next: Unit 2"], [Flame, "3-day streak"]];
  return (
    <div className="grid justify-items-center gap-4">
      {items.map(([Icon, t], k) => (
        <motion.div key={t} initial={{ width: 60, opacity: 0 }} animate={{ width: 300, opacity: 1 }} transition={{ delay: 0.3 + k * 0.5, type: "spring", stiffness: 120, damping: 15 }} className="flex h-12 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-black px-5 font-bold shadow-[0_20px_40px_-15px_rgb(0_0_0/0.9)] ring-1 ring-white/15">
          <Icon className="size-4 shrink-0" aria-hidden /> {t}
        </motion.div>
      ))}
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  if (!items.length) return <WisOrb state="thinking" size={160} />;
  return (
    <div className="flex max-w-2xl flex-wrap justify-center gap-3">
      {items.map((t, k) => (
        <motion.span key={t} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 + k * 0.2, type: "spring" }} className="rounded-full bg-white/12 px-5 py-3 text-lead font-bold ring-1 ring-white/25 backdrop-blur-md">
          {t}
        </motion.span>
      ))}
    </div>
  );
}
