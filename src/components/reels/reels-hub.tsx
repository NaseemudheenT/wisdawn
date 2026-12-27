"use client";

import { publicOrigin } from "@/lib/site";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, BookOpen, Check, Clapperboard, Flag, Heart, Pause, Play, Share2, Sparkles, Trash2, Upload, Volume2, VolumeX, X } from "lucide-react";
import { Theatre, type Film } from "./theatre";
import { beatSpeech, courseReels, type Reel, type ReelBeat } from "@/data/reels";
import { subjects } from "@/data/subjects";
import { canSpeak, speak, stopSpeech } from "@/lib/speech";
import { useCloud } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";
import { useActiveCourse } from "@/lib/active-course";
import { myClasses, type ClassRow } from "@/lib/classes";
import { addAiReel, communityReels, deleteReel, myCloudReels, postReel, reelError, reelVideoUrl, removeAiReel, reportReel, reviewQueue, reviewReel, toggleLike, toggleSave, useReelsLocal, type CloudReel } from "@/lib/reels";
import { CloudGroup } from "@/components/account/cloud-group";
import { WisdawnEdits } from "./edits";
import { useToast } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";
import { clearActivity, setActivity } from "@/lib/live-activity";
import { Glyph } from "@/components/ui/glyph";
import { FilmsShelf } from "@/components/films/films-shelf";

type View = "feed" | "saved" | "make";
const field = "h-11 w-full rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink";

type Item = { kind: "fact"; id: string; reel: Reel } | { kind: "video"; id: string; v: NasaVideo } | { kind: "community"; id: string; reel: CloudReel };

/** Which real-footage topic suits each course. */
const VIDEO_TOPIC: Record<string, string> = { space: "space", oceans: "ocean", climate: "earth", technology: "tech", body: "earth", coding: "tech", business: "earth", money: "earth" };

/**
 * Reels, like Instagram: one feed that never stops. Fact reels made from the learner's course, real footage
 * (NASA's library) and approved community videos come mixed together, and start playing as soon as the page
 * opens (muted until the first tap, as browsers require). Saved and Make are one tap away at the top.
 */
/** Real footage by subject (NASA's library), chosen with the chips above the feed. */
const TOPIC_CHIPS: [string, string][] = [
  ["foryou", "For you"],
  ["space", "Space"],
  ["earth-4k", "Earth"],
  ["mars", "Mars"],
  ["moon", "Moon"],
  ["black-holes", "Black holes"],
  ["sun", "The Sun"],
  ["deep-space", "Deep space"],
  ["ocean", "Oceans"],
  ["tech", "Technology"],
];

export function ReelsHub() {
  const [view, setView] = useState<View>("feed");
  const [topic, setTopic] = useState("foryou");
  const [videoState, setVideoState] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [first, setFirst] = useState("");
  const local = useReelsLocal();
  const active = useActiveCourse();
  const c = useCloud();
  const [videos, setVideos] = useState<NasaVideo[]>([]);
  const [people, setPeople] = useState<CloudReel[]>([]);
  const [theatre, setTheatre] = useState<{ films: Film[]; start: number; library?: boolean } | null>(null);
  const films = useMemo<Film[]>(() => videos.map((v) => ({ id: v.id, title: v.title, src: v.src, hd: v.hd, uhd: v.uhd, poster: v.poster, credit: `NASA · ${v.center} · ${v.date}` })), [videos]);
  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get("r") ?? "";
    if (r) {
      const t = window.setTimeout(() => setFirst(r), 0);
      return () => window.clearTimeout(t);
    }
  }, []);
  // Real footage for the course, and the community's approved videos, load in the background.
  useEffect(() => {
    let live = true;
    const t = window.setTimeout(() => live && setVideoState("loading"), 0);
    fetch(`/api/nasa-videos?topic=${topic === "foryou" ? (VIDEO_TOPIC[active.id] ?? "earth") : topic}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { videos?: NasaVideo[] }) => {
        if (!live) return;
        setVideos(j.videos ?? []);
        setVideoState((j.videos ?? []).length ? "ready" : "failed");
      })
      .catch(() => live && setVideoState("failed"));
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [active.id, topic, retry]);
  useEffect(() => {
    if (!c.configured || !c.ready) return;
    let live = true;
    communityReels()
      .then((l) => live && setPeople(l))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [c.configured, c.ready]);

  const feed = useMemo(() => {
    // A chosen subject shows real footage only; "For you" mixes in a short Wis explainer from your course now and then.
    const facts: Item[] = topic === "foryou" ? [...local.ai, ...courseReels(active.id)].map((r) => ({ kind: "fact" as const, id: r.id, reel: r })) : [];
    const vids: Item[] = videos.map((v) => ({ kind: "video" as const, id: `nasa-${v.id}`, v }));
    const comm: Item[] = people.map((r) => ({ kind: "community" as const, id: `c-${r.id}`, reel: r }));
    // Real first: two pieces of real footage, then a community video, then one Wis explainer, and so on.
    const out: Item[] = [];
    let f = 0;
    let v = 0;
    let m = 0;
    while (f < facts.length || v < vids.length || m < comm.length) {
      for (let k = 0; k < 2 && v < vids.length; k++) out.push(vids[v++]);
      if (m < comm.length) out.push(comm[m++]);
      if (f < facts.length) out.push(facts[f++]);
    }
    const savedId = (x: Item) => (x.kind === "video" ? x.v.id : x.kind === "community" ? x.reel.id : x.id);
    let list = view === "saved" ? out.filter((x) => local.saved.includes(savedId(x))) : out;
    const i = list.findIndex((x) => x.id === first || savedId(x) === first);
    if (i > 0) list = [list[i], ...list.slice(0, i), ...list.slice(i + 1)];
    return list;
  }, [local.ai, local.saved, active.id, videos, people, view, first, topic]);

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="flex items-center gap-2">
        <h1 className="mr-auto font-display text-h2 font-[700]">WisWatch</h1>
        <button type="button" onClick={() => setTheatre({ films, start: 0, library: true })} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-small font-bold text-white disabled:opacity-50" title={films.length ? "Watch in the WisMovie theatre" : "Films load when you're online"}>
          <Clapperboard className="size-4" aria-hidden /> WisMovie
        </button>
        <button type="button" aria-pressed={view === "saved"} onClick={() => setView((x) => (x === "saved" ? "feed" : "saved"))} className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-small font-bold", view === "saved" ? "bg-brand text-white" : "glass")}>
          <Bookmark className="size-4" aria-hidden /> Saved
        </button>
        <button type="button" aria-pressed={view === "make"} onClick={() => setView((x) => (x === "make" ? "feed" : "make"))} className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-small font-bold", view === "make" ? "bg-brand text-white" : "glass")}>
          <Upload className="size-4" aria-hidden /> Make
        </button>
      </div>
      {view === "feed" ? <FilmsShelf /> : null}
      {view === "feed" ? (
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Real footage by subject">
          {TOPIC_CHIPS.map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={topic === k} onClick={() => setTopic(k)} className={cn("h-9 shrink-0 rounded-full px-4 text-small font-bold transition-colors", topic === k ? "bg-brand text-white" : "glass text-fg-2 hover:text-fg")}>
              {label}
            </button>
          ))}
        </div>
      ) : null}
      {view === "feed" && videoState === "failed" ? (
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <p className="text-small font-semibold text-fg-2">Real footage couldn&apos;t load just now.</p>
          <button type="button" onClick={() => setRetry((n) => n + 1)} className="h-9 rounded-full bg-brand px-4 text-small font-bold text-white">
            Try again
          </button>
        </div>
      ) : null}
      {view === "make" ? (
        <Make onWatch={() => setView("feed")} />
      ) : view === "feed" && videoState === "loading" && !feed.length ? (
        <div className="glass grid h-[min(70dvh,640px)] place-items-center rounded-[28px]" aria-busy="true">
          <span className="grid justify-items-center gap-3 text-small font-semibold text-fg-2">
            <span className="size-9 animate-spin rounded-full border-[3px] border-ink border-t-transparent" aria-hidden />
            Loading real footage…
          </span>
        </div>
      ) : feed.length ? (
        <Feed
          key={view}
          items={feed}
          keyOf={(x) => x.id}
          render={(x, on, next) =>
            x.kind === "fact" ? (
              <ExplainerReel key={on ? `${x.id}-on` : x.id} reel={x.reel} active={on} onDone={next} />
            ) : x.kind === "video" ? (
              <NasaReel v={x.v} active={on} onDone={next} onTheatre={() => setTheatre({ films, start: Math.max(0, films.findIndex((f) => f.id === x.v.id)) })} />
            ) : (
              <VideoReel reel={x.reel} active={on} onDone={next} />
            )
          }
        />
      ) : (
        <Empty text={view === "saved" ? "Reels you save appear here." : "Nothing here yet."} />
      )}
      <AnimatePresence>{theatre ? <Theatre films={theatre.films} start={theatre.start} library={theatre.library} onClose={() => setTheatre(null)} /> : null}</AnimatePresence>
      <p className="text-caption text-fg-3">Real footage from NASA&apos;s Image and Video Library, credited on each video. Community videos appear only after review.</p>
    </div>
  );
}

function Empty({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="glass grid min-h-60 place-items-center rounded-xl p-6 text-center">
      <div className="grid gap-3">
        <p className="font-semibold text-fg-2">{text}</p>
        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the vertical feed

// Like every video app, the feed starts muted (browsers block sound before a tap); the first tap turns it on.
let soundOn = false;
const soundSubs = new Set<(on: boolean) => void>();
function useSound() {
  const [on, setOn] = useState(soundOn);
  useEffect(() => {
    soundSubs.add(setOn);
    return () => void soundSubs.delete(setOn);
  }, []);
  return [on, (v: boolean) => ((soundOn = v), soundSubs.forEach((f) => f(v)))] as const;
}

function Feed<T>({ items, keyOf, render }: { items: T[]; keyOf: (t: T) => string; render: (t: T, active: boolean, next: () => void) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [, setSound] = useSound();
  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length]);
  useEffect(() => () => stopSpeech(), []);
  // Scroll only the feed (never the page), one reel per screen.
  const go = useCallback((i: number) => {
    const root = box.current;
    if (root) root.scrollTo({ top: i * root.clientHeight, behavior: "smooth" });
  }, []);
  // When a reel finishes, move to the next one (worked out from where the feed is scrolled).
  const [ended, setEnded] = useState(0);
  const next = useCallback(() => setEnded((n) => n + 1), []);
  useEffect(() => {
    if (ended) go(active + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a reel ends
  }, [ended]);
  return (
    <div className="relative">
      <div
        ref={box}
        tabIndex={0}
        aria-label="Reels feed. Use the arrow keys to move between reels."
        onPointerDown={() => !soundOn && setSound(true)}
        onKeyDown={(e) => {
          const d = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          go(Math.max(0, Math.min(items.length - 1, active + d)));
        }}
        className="h-[calc(100dvh-250px)] min-h-[440px] md:h-[calc(100dvh-190px)] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-2xl outline-none [scrollbar-width:none]"
      >
        {items.map((t, i) => (
          <section key={keyOf(t)} data-i={i} className="grid h-full snap-start snap-always place-items-center py-1">
            {/* Only the reels near the one on screen are built; the rest stay empty until you scroll near them. */}
            {Math.abs(i - active) <= 2 ? render(t, i === active, next) : null}
          </section>
        ))}
      </div>
    </div>
  );
}

const card = "relative h-full max-h-[calc(100dvh-200px)] aspect-[9/16] max-w-full overflow-clip rounded-[28px] shadow-2xl";

function Rail({ children }: { children: ReactNode }) {
  return <div className="absolute bottom-24 right-2.5 z-10 grid gap-3">{children}</div>;
}
function RailButton({ label, onClick, on, icon: Icon, href }: { label: string; onClick?: () => void; on?: boolean; icon: typeof Heart; href?: string }) {
  const cls = cn("grid size-11 place-items-center rounded-full bg-black/30 text-white backdrop-blur transition-transform active:scale-90", on && "bg-white text-[#e5484d]");
  return href ? (
    <Link href={href} aria-label={label} title={label} className={cls}>
      <Icon className="size-5" aria-hidden />
    </Link>
  ) : (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className={cls}
    >
      <Icon className={cn("size-5", on && "fill-current")} aria-hidden />
    </button>
  );
}
function useShare() {
  const { toast } = useToast();
  return (id: string, title: string) => {
    const url = `${publicOrigin()}/reels?r=${encodeURIComponent(id)}`;
    if (navigator.share) void navigator.share({ title, url }).catch(() => {});
    else void navigator.clipboard?.writeText(url).then(() => toast({ title: "Link copied", tone: "ok" }));
  };
}

const BEAT_LABEL: Record<ReelBeat["kind"], string> = { title: "", idea: "The idea", example: "Real example", world: "In real life", think: "Think about it" };
const estimate = (t: string) => Math.max(2600, Math.min(9000, t.length * 62));

/** A Wisdawn explainer reel: narrated beats over moving colour, one idea at a time. */
function ExplainerReel({ reel, active, onDone }: { reel: Reel; active: boolean; onDone: () => void }) {
  const [beat, setBeat] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  const [sound, setSound] = useSound();
  const local = useReelsLocal();
  const share = useShare();
  const b = reel.beats[beat];
  const playing = active && !paused && !ended;
  useEffect(() => {
    if (!active) return;
    setActivity({ id: "reel", icon: "🎬", title: reel.title, detail: paused ? "Paused" : `${beat + 1} of ${reel.beats.length}`, progress: (beat + 1) / reel.beats.length, href: `/reels?r=${reel.id}`, priority: 1 });
    return () => clearActivity("reel");
  }, [active, paused, beat, reel.title, reel.beats.length, reel.id]);
  const waiting = b.kind === "think" && pick === null;

  useEffect(() => {
    if (!playing) return;
    let alive = true;
    const timers: number[] = [];
    const advance = () => {
      if (!alive) return;
      alive = false;
      if (beat < reel.beats.length - 1) setBeat(beat + 1);
      else setEnded(true);
    };
    const text = b.kind === "think" && pick !== null ? `${pick === b.answer ? "Yes." : "Not quite."} ${b.why}` : beatSpeech(b);
    if (sound && canSpeak()) {
      speak(text, { label: reel.title, onEnd: () => (waiting ? undefined : timers.push(window.setTimeout(advance, 450))) });
      if (!waiting) timers.push(window.setTimeout(advance, estimate(text) + 6000)); // in case the voice never finishes
    } else if (!waiting) timers.push(window.setTimeout(advance, estimate(text)));
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
      stopSpeech();
    };
  }, [playing, beat, sound, pick, b, reel.beats.length, reel.title, waiting]);
  // At the end, a moment to take it in, then on to the next reel.
  useEffect(() => {
    if (!ended || !active || paused) return;
    const t = window.setTimeout(onDone, 2200);
    return () => window.clearTimeout(t);
  }, [ended, active, paused, onDone]);

  const step = (d: number) => {
    setEnded(false);
    setPick(null);
    setBeat(Math.max(0, Math.min(reel.beats.length - 1, beat + d)));
  };

  return (
    <article className={card} style={{ background: `linear-gradient(160deg, ${reel.colour[0]}, ${reel.colour[1]})` }} aria-label={`${reel.title}, ${reel.subjectName}`}>
      <div aria-hidden className="reel-orbs absolute inset-0" />
      <span aria-hidden className="absolute -right-6 top-16 select-none text-[160px] leading-none opacity-20 blur-[1px]">
        <Glyph e={reel.icon} size={44} />
      </span>
      {/* progress */}
      <div className="absolute inset-x-3 top-3 z-10 flex gap-1">
        {reel.beats.map((_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
            <span className={cn("block h-full rounded-full bg-white", i < beat || ended ? "w-full" : i === beat ? (playing && !waiting ? "reel-fill" : "w-1/2") : "w-0")} style={i === beat && playing && !waiting ? { animationDuration: `${estimate(beatSpeech(b))}ms` } : undefined} />
          </span>
        ))}
      </div>
      <div className="absolute inset-x-3 top-7 z-10 flex items-center gap-2">
        <span className="rounded-full bg-black/25 px-2.5 py-1 text-caption font-bold text-white backdrop-blur">
          <Glyph e={reel.icon} size={14} /> {reel.subjectName}
        </span>
        {reel.by === "ai" ? <span className="rounded-full bg-white/90 px-2 py-0.5 text-caption font-bold text-[#13241c]">AI teacher · check key facts</span> : null}
        <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)} className="ml-auto grid size-9 place-items-center rounded-full bg-black/25 text-white backdrop-blur">
          {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
      </div>
      {/* tap zones: back / forward */}
      <button type="button" aria-label="Previous" className="absolute inset-y-16 left-0 z-[5] w-1/3" onClick={() => step(-1)} />
      <button type="button" aria-label="Next" className="absolute inset-y-16 right-14 z-[5] w-[45%]" onClick={() => step(1)} disabled={waiting} />

      <div className="pointer-events-none absolute bottom-24 left-5 right-[68px] top-20 z-[6] grid place-items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${beat}-${pick ?? ""}`}
            initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full text-white"
          >
            {b.kind === "title" ? (
              <div className="grid gap-3">
                <p className="text-small font-bold uppercase tracking-[0.12em] text-white/75">{b.sub}</p>
                <h2 className="font-display text-[clamp(28px,4.6vh,42px)] font-[800] leading-[1.05] text-balance">{b.text}</h2>
              </div>
            ) : b.kind === "think" ? (
              <div className="pointer-events-auto grid gap-2.5">
                <p className="text-small font-bold text-white/75">{BEAT_LABEL.think}</p>
                <p className="font-display text-[clamp(19px,2.8vh,26px)] font-[700] leading-snug">{b.text}</p>
                {b.options.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    disabled={pick !== null}
                    onClick={() => setPick(i)}
                    className={cn(
                      "min-h-11 rounded-2xl px-4 py-2 text-left text-small font-bold backdrop-blur transition-colors",
                      pick === null ? "bg-white/18 hover:bg-white/28" : i === b.answer ? "bg-white text-[#13241c]" : i === pick ? "bg-black/35 line-through" : "bg-white/10 opacity-60",
                    )}
                  >
                    {pick !== null && i === b.answer ? <Check className="mr-1.5 inline size-4" aria-hidden /> : null}
                    {o}
                  </button>
                ))}
                {pick !== null ? <p className="rounded-2xl bg-black/25 p-3 text-small font-semibold">{b.why}</p> : null}
              </div>
            ) : (
              <div className="grid gap-3">
                <p className="text-small font-bold text-white/75">{BEAT_LABEL[b.kind]}</p>
                <p className="font-display text-[clamp(20px,3.1vh,30px)] font-[700] leading-snug text-pretty">{b.text}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Rail>
        <RailButton label={local.liked.includes(reel.id) ? "Unlike" : "Like"} on={local.liked.includes(reel.id)} onClick={() => toggleLike(reel.id)} icon={Heart} />
        <RailButton label={local.saved.includes(reel.id) ? "Remove from saved" : "Save"} on={local.saved.includes(reel.id)} onClick={() => toggleSave(reel.id)} icon={Bookmark} />
        <RailButton label="Share" onClick={() => share(reel.id, reel.title)} icon={Share2} />
        <RailButton label={sound ? "Turn narration off" : "Turn narration on"} onClick={() => setSound(!sound)} icon={sound ? Volume2 : VolumeX} />
        {reel.href ? <RailButton label="Learn it properly" href={reel.href} icon={BookOpen} /> : null}
      </Rail>
      <div className="absolute inset-x-4 bottom-4 z-10 text-white">
        <p className="font-display text-h3 font-[700] leading-tight drop-shadow">{reel.title}</p>
        <p className="text-caption font-semibold text-white/80">{reel.by === "ai" ? "Made by Wis" : "A Wisdawn explainer"} · narrated</p>
      </div>
      <AnimatePresence>
        {ended ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 grid place-items-center bg-black/45 backdrop-blur-sm">
            <div className="grid gap-2 text-center text-white">
              <p className="font-display text-h2 font-[700]">Nice one.</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => (setEnded(false), setPick(null), setBeat(0))} className="h-11 rounded-full bg-white/20 px-4 font-bold">
                  Watch again
                </button>
                {reel.href ? (
                  <Link href={reel.href} className="inline-flex h-11 items-center rounded-full bg-white px-4 font-bold text-[#13241c]">
                    Try the lab
                  </Link>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}

// ---------------------------------------------------------------- real videos (NASA)

type NasaVideo = { id: string; title: string; description: string; date: string; center: string; src: string; hd?: string | null; uhd?: string | null; poster: string | null; page: string };

function NasaReel({ v, active, onDone, onTheatre }: { v: NasaVideo; active: boolean; onDone: () => void; onTheatre: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useSound();
  const local = useReelsLocal();
  const share = useShare();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (active) void el.play().catch(() => {});
    else el.pause();
  }, [active]);
  useEffect(() => {
    if (!active) return;
    setActivity({ id: "reel", icon: "🛰️", title: v.title, detail: "NASA video", href: "/reels", priority: 1 });
    return () => clearActivity("reel");
  }, [active, v.title]);
  return (
    <article className={cn(card, "bg-black")} aria-label={v.title}>
      <video ref={ref} src={active ? v.src : undefined} poster={v.poster ?? undefined} className="absolute inset-0 size-full object-cover" playsInline muted={!sound} onEnded={onDone} preload="none" />
      <Rail>
        <RailButton label={local.liked.includes(v.id) ? "Unlike" : "Like"} on={local.liked.includes(v.id)} onClick={() => toggleLike(v.id)} icon={Heart} />
        <RailButton label={local.saved.includes(v.id) ? "Remove from saved" : "Save"} on={local.saved.includes(v.id)} onClick={() => toggleSave(v.id)} icon={Bookmark} />
        <RailButton label="Share" onClick={() => share(v.id, v.title)} icon={Share2} />
        <RailButton label="Watch in the WisMovie theatre" onClick={() => (ref.current?.pause(), onTheatre())} icon={Clapperboard} />
        <RailButton label={sound ? "Mute" : "Sound on"} onClick={() => setSound(!sound)} icon={sound ? Volume2 : VolumeX} />
      </Rail>
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pr-16 text-white">
        <p className="text-caption font-bold text-white/80">{v.center} · {v.date}</p>
        <p className="font-display text-h3 font-[700] leading-tight">{v.title}</p>
        {v.description ? <p className="mt-1 line-clamp-3 text-caption font-semibold text-white/85">{v.description}</p> : null}
        <a href={v.page} target="_blank" rel="noreferrer" className="mt-1 inline-block text-caption font-bold underline">
          Watch on NASA
        </a>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------- community videos

function VideoReel({ reel, active, onDone }: { reel: CloudReel; active: boolean; onDone: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [url, setUrl] = useState("");
  const [sound, setSound] = useSound();
  const [reporting, setReporting] = useState(false);
  const local = useReelsLocal();
  const share = useShare();
  useEffect(() => {
    if (!active || url) return;
    let live = true;
    reelVideoUrl(reel.path)
      .then((u) => live && setUrl(u))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [active, url, reel.path]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) void v.play().catch(() => {});
    else v.pause();
  }, [active, url]);
  const subject = subjects.find((s) => s.id === reel.subject);
  return (
    <article className={cn(card, "bg-black")} aria-label={reel.title}>
      {url ? <video ref={ref} src={url} className="absolute inset-0 size-full object-cover" playsInline muted={!sound} onEnded={onDone} preload="metadata" /> : <div className="absolute inset-0 animate-pulse bg-white/5" />}
      <Rail>
        <RailButton label={local.liked.includes(reel.id) ? "Unlike" : "Like"} on={local.liked.includes(reel.id)} onClick={() => toggleLike(reel.id)} icon={Heart} />
        <RailButton label="Share" onClick={() => share(reel.id, reel.title)} icon={Share2} />
        <RailButton label={sound ? "Mute" : "Sound on"} onClick={() => setSound(!sound)} icon={sound ? Volume2 : VolumeX} />
        <RailButton label="Report this reel" onClick={() => setReporting(true)} icon={Flag} />
      </Rail>
      <div className="absolute inset-x-4 bottom-4 z-10 bg-gradient-to-t from-black/60 to-transparent text-white">
        {subject ? <p className="text-caption font-bold"><Glyph e={subject.icon} size={14} /> {subject.name}</p> : null}
        <p className="font-display text-h3 font-[700] leading-tight">{reel.title}</p>
        {reel.description ? <p className="line-clamp-2 text-caption font-semibold text-white/85">{reel.description}</p> : null}
      </div>
      <AnimatePresence>{reporting ? <ReportSheet reel={reel} onClose={() => setReporting(false)} /> : null}</AnimatePresence>
    </article>
  );
}

const REASONS = ["Wrong or misleading facts", "Not suitable for children", "Bullying, hate or harassment", "Shows someone's private details", "Spam or advertising"];
function ReportSheet({ reel, onClose }: { reel: CloudReel; onClose: () => void }) {
  const c = useCloud();
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  return (
    <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 320 }} className="absolute inset-x-0 bottom-0 z-30 grid gap-2 rounded-t-3xl bg-surface p-4 text-fg">
      <div className="flex items-center justify-between">
        <p className="font-display text-h3 font-[700]">Report this reel</p>
        <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-subtle">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      {!c.id ? (
        <p className="text-small font-semibold text-fg-2">Sign in to the Wisdawn cloud (Settings → Wisdawn cloud) to report reels. Reports stop misuse, so each comes from a real account.</p>
      ) : (
        <>
          {REASONS.map((r) => (
            <button key={r} type="button" aria-pressed={reason === r} onClick={() => setReason(r)} className={cn("min-h-10 rounded-xl px-3 text-left text-small font-bold", reason === r ? "bg-ink-soft text-ink" : "bg-subtle")}>
              {r}
            </button>
          ))}
          <button
            type="button"
            disabled={!reason}
            onClick={() =>
              void reportReel(reel.id, reason)
                .then(() => toast({ title: "Thanks. We'll take a look.", body: "Reels with several reports are hidden until they're checked.", tone: "ok" }))
                .catch((e) => toast({ title: "Not reported", body: reelError(e), tone: "warn" }))
                .finally(onClose)
            }
            className="h-11 rounded-xl bg-brand font-bold text-white disabled:opacity-50"
          >
            Send report
          </button>
        </>
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------- making reels

function Make({ onWatch }: { onWatch: () => void }) {
  const c = useCloud();
  const [mode, setMode] = useState<null | "upload">(null);
  const [mineKey, setMineKey] = useState(0);
  return (
    <div className="grid gap-4">
      <WisdawnEdits />
      <AiTeacher onWatch={onWatch} />
      <section className="glass grid gap-3 rounded-xl p-5">
        <div>
          <h2 className="font-display text-h3 font-[700]">Upload a video you made</h2>
          <p className="text-small font-semibold text-fg-2">Footage, screen recordings, drawings or experiments: no faces. A teacher or Wisdawn checks every reel before others can see it.</p>
        </div>
        {!c.configured ? (
          <p className="text-small font-semibold">The Wisdawn cloud is not connected on this site, so reels can&apos;t be posted here.</p>
        ) : !c.id ? (
          <>
            <p className="text-small font-semibold">Sign in to post reels:</p>
            <CloudGroup />
          </>
        ) : mode ? (
          <Maker uid={c.id} onClose={() => setMode(null)} onPosted={() => (setMode(null), setMineKey((k) => k + 1))} />
        ) : (
          <div className="grid gap-2">
            <button type="button" onClick={() => setMode("upload")} className="flex items-center gap-3 rounded-2xl bg-subtle p-4 text-left font-bold">
              <span className="grid size-11 place-items-center rounded-full bg-brand text-white">
                <Upload className="size-5" aria-hidden />
              </span>
              Upload a video
            </button>
          </div>
        )}
      </section>
      {c.id ? <MyReels key={mineKey} uid={c.id} /> : null}
    </div>
  );
}

function AiTeacher({ onWatch }: { onWatch: () => void }) {
  const s = useLearner();
  const local = useReelsLocal();
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const make = async () => {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/reel-script", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ topic, ageGroup: s?.profile?.ageGroup, language: "English" }) });
      if (r.status === 503) throw new Error("AI teachers need the owner to connect an AI service on Vercel. Wisdawn's own explainer reels work without it.");
      if (!r.ok) throw new Error("The AI teacher couldn't write that reel. Try a different topic.");
      const j = (await r.json()) as { title: string; subject: string; beats: ReelBeat[] };
      const match = subjects.find((x) => x.name.toLowerCase().includes(j.subject.toLowerCase()) || j.subject.toLowerCase().includes(x.id));
      addAiReel({ id: `ai-${crypto.randomUUID().slice(0, 8)}`, subject: match?.id ?? "ai", subjectName: match?.name ?? j.subject, icon: match?.icon ?? "✨", colour: match?.colour ?? ["#5b4bd6", "#1e1b4b"], title: j.title, beats: j.beats, by: "ai" });
      setTopic("");
      onWatch();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="glass grid gap-3 rounded-xl p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(160deg,#7c6cf0,#2a2470)] text-white">
          <Sparkles className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-h3 font-[700]">Ask an AI teacher for a reel</h2>
          <p className="text-small font-semibold text-fg-2">Type any topic and Wisdawn&apos;s AI teacher makes a narrated one-minute explainer, kept on this device.</p>
        </div>
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (topic.trim().length > 1) void make();
        }}
      >
        <input className={field} maxLength={120} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. How do vaccines train the body?" aria-label="Reel topic" />
        <button disabled={busy || topic.trim().length < 2} className="h-11 shrink-0 rounded-xl bg-brand px-4 font-bold text-white disabled:opacity-50">
          {busy ? "Writing…" : "Make it"}
        </button>
      </form>
      {msg ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{msg}</p> : null}
      {local.ai.length ? (
        <ul className="grid gap-1">
          {local.ai.map((r) => (
            <li key={r.id} className="flex items-center gap-2 rounded-xl bg-subtle px-3 py-2">
              <Glyph e={r.icon} size={18} />
              <span className="min-w-0 flex-1 truncate text-small font-bold">{r.title}</span>
              <button type="button" onClick={onWatch} className="h-8 rounded-full bg-brand px-3 text-caption font-bold text-white">
                Watch
              </button>
              <button type="button" aria-label={`Delete ${r.title}`} onClick={() => removeAiReel(r.id)} className="grid size-8 place-items-center rounded-full hover:bg-line">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Maker({ uid, onClose, onPosted }: { uid: string; onClose: () => void; onPosted: () => void }) {
  const s = useLearner();
  const child = audienceOf(s?.profile) === "child";
  const { toast } = useToast();
  const [clip, setClip] = useState<{ blob: Blob; url: string; seconds: number } | null>(null);
  const [err, setErr] = useState("");
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [meta, setMeta] = useState({ title: "", subject: "", description: "", classId: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void myClasses()
      .then(setClasses)
      .catch(() => {});
  }, []);
  useEffect(() => () => (clip ? URL.revokeObjectURL(clip.url) : undefined), [clip]);

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!/^video\/(mp4|webm|quicktime)$/.test(f.type)) return setErr("Choose an MP4, WebM or MOV video.");
    if (f.size > 50 * 1024 * 1024) return setErr("That video is too big. Reels can be up to 50 MB.");
    const url = URL.createObjectURL(f);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => {
      if (v.duration > 180) {
        URL.revokeObjectURL(url);
        setErr("Reels can be up to 3 minutes long.");
      } else {
        setErr("");
        setClip({ blob: f, url, seconds: v.duration || 1 });
      }
    };
    v.onerror = () => setErr("This video can't be read in your browser.");
    v.src = url;
  };
  const post = async () => {
    if (!clip) return;
    setBusy(true);
    try {
      await postReel(uid, clip.blob, { ...meta, classOnly: child, seconds: clip.seconds });
      toast({ title: "Reel sent for review", body: meta.classId ? "Your teacher will check it." : "Wisdawn checks new reels before they're public.", tone: "ok" });
      onPosted();
    } catch (e) {
      setErr(reelError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-3xl bg-[#13241c]">
        {clip ? (
          <video src={clip.url} controls playsInline className="absolute inset-0 size-full object-cover" />
        ) : (
          <label className="absolute inset-0 grid cursor-pointer place-items-center p-4 text-center text-white">
            <span className="grid gap-2">
              <Upload className="mx-auto size-8" aria-hidden />
              <span className="font-bold">Choose a video</span>
              <span className="text-caption text-white/75">MP4, WebM or MOV · up to 3 minutes · 50 MB</span>
            </span>
            <input type="file" accept="video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
        )}
      </div>
      <div className="grid content-start gap-2">
        {clip ? (
          <form
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void post();
            }}
          >
            <input className={field} required minLength={2} maxLength={100} placeholder="Title, e.g. Why the sky is blue" value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
            <select className={field} value={meta.subject} onChange={(e) => setMeta({ ...meta, subject: e.target.value })} aria-label="Subject">
              <option value="">Subject (optional)</option>
              {subjects.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <textarea className={cn(field, "h-20 py-2")} maxLength={500} placeholder="What will people learn? (optional)" value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} />
            <select className={field} value={meta.classId} required={child} onChange={(e) => setMeta({ ...meta, classId: e.target.value })} aria-label="Share with">
              <option value="">{child ? "Choose your class" : "Everyone (after Wisdawn checks it)"}</option>
              {classes.map((k) => (
                <option key={k.id} value={k.id}>
                  My class: {k.name}
                </option>
              ))}
            </select>
            <p className="text-caption font-semibold text-fg-3">
              {child
                ? "Your reel is shared only with your class, after your teacher checks it."
                : meta.classId
                  ? "Your class sees it straight away; your teacher can approve it for everyone."
                  : "Only you can see it until Wisdawn approves it."}{" "}
              Don&apos;t show home addresses, school names or other private details.
            </p>
            <div className="flex gap-2">
              <button disabled={busy || (child && !meta.classId)} className="h-11 flex-1 rounded-xl bg-brand font-bold text-white disabled:opacity-50">
                {busy ? "Posting…" : "Post for review"}
              </button>
              <button type="button" onClick={() => setClip(null)} className="h-11 rounded-xl bg-subtle px-4 font-bold">
                Redo
              </button>
            </div>
          </form>
        ) : null}
        {child && !classes.length ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">Join your class first (Classes → Join with a code). Children&apos;s reels are shared only with their class.</p> : null}
        {err ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{err}</p> : null}
        <button type="button" onClick={onClose} className="h-10 justify-self-start rounded-xl px-3 text-small font-bold text-fg-2 hover:bg-subtle">
          Cancel
        </button>
      </div>
    </div>
  );
}

const STATUS: Record<CloudReel["status"], string> = { pending: "Waiting for review", approved: "Approved", rejected: "Not approved", hidden: "Hidden after reports" };

function MyReels({ uid }: { uid: string }) {
  const { toast } = useToast();
  const [mine, setMine] = useState<CloudReel[]>([]);
  const [queue, setQueue] = useState<CloudReel[]>([]);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([myCloudReels(uid), reviewQueue(uid)]);
      setMine(a);
      setQueue(b);
      setErr("");
    } catch (e) {
      setErr(reelError(e));
    }
  }, [uid]);
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);
  if (err) return <p className="glass rounded-xl p-4 text-small font-semibold">{err}</p>;
  return (
    <>
      {queue.length ? (
        <section className="glass grid gap-2 rounded-xl p-5">
          <h2 className="font-display text-h3 font-[700]">Reels to review ({queue.length})</h2>
          <p className="text-small font-semibold text-fg-2">Check the facts and that nothing private or unkind is shown. Approved reels are public, except children&apos;s reels, which stay in their class.</p>
          {queue.map((r) => (
            <ReviewRow key={r.id} r={r} onDone={load} />
          ))}
        </section>
      ) : null}
      {mine.length ? (
        <section className="glass grid gap-2 rounded-xl p-5">
          <h2 className="font-display text-h3 font-[700]">Your reels</h2>
          {mine.map((r) => (
            <div key={r.id} className="flex items-center gap-2 rounded-xl bg-subtle px-3 py-2">
              <span className="min-w-0 flex-1 truncate font-bold">{r.title}</span>
              <span className={cn("rounded-full px-2 py-0.5 text-caption font-bold", r.status === "approved" ? "bg-ok/15 text-ok" : r.status === "pending" ? "bg-ink-soft text-ink" : "bg-warn/15")}>{STATUS[r.status]}</span>
              <button
                type="button"
                aria-label={`Delete ${r.title}`}
                onClick={() =>
                  void deleteReel(r)
                    .then(() => (toast({ title: "Reel deleted", tone: "ok" }), load()))
                    .catch((e) => toast({ title: "Not deleted", body: reelError(e), tone: "warn" }))
                }
                className="grid size-8 place-items-center rounded-full hover:bg-line"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
        </section>
      ) : null}
    </>
  );
}

function ReviewRow({ r, onDone }: { r: CloudReel; onDone: () => void }) {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const decide = (status: "approved" | "rejected" | "hidden") =>
    void reviewReel(r.id, status)
      .then(() => (toast({ title: status === "approved" ? "Approved" : status === "rejected" ? "Not approved" : "Hidden", tone: "ok" }), onDone()))
      .catch((e) => toast({ title: "Not changed", body: reelError(e), tone: "warn" }));
  return (
    <div className="grid gap-2 rounded-xl bg-subtle p-3 sm:grid-cols-[120px_1fr]">
      <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-black">
        {url ? (
          <video src={url} controls playsInline className="absolute inset-0 size-full object-cover" />
        ) : (
          <button type="button" onClick={() => void reelVideoUrl(r.path).then(setUrl).catch(() => {})} className="absolute inset-0 grid place-items-center text-white" aria-label={`Play ${r.title}`}>
            <Play className="size-7" aria-hidden />
          </button>
        )}
      </div>
      <div className="grid content-start gap-1">
        <p className="font-bold">{r.title}</p>
        {r.description ? <p className="text-small">{r.description}</p> : null}
        <p className="text-caption font-semibold text-fg-3">
          {STATUS[r.status]}
          {r.reports ? ` · ${r.reports} reports` : ""}
          {r.class_only ? " · class only (child)" : ""}
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <button type="button" onClick={() => decide("approved")} className="h-9 rounded-full bg-brand px-4 text-small font-bold text-white">
            Approve
          </button>
          <button type="button" onClick={() => decide("rejected")} className="h-9 rounded-full bg-line px-4 text-small font-bold">
            Don&apos;t approve
          </button>
        </div>
      </div>
    </div>
  );
}
