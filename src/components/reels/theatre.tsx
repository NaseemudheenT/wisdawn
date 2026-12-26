"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { playCinemaIdent } from "@/lib/cinema-sound";

/**
 * WisMovie: a theatre for real films (NASA footage, approved community videos).
 *
 * A modern cinema: a wide screen that powers on with a beam of light, sleek recliner rows lit by floor LEDs, the
 * room lit by the film, and a WisMovie opening (title and a deep cinematic whoosh and boom) before each film.
 * Shelves of real NASA films: Earth in 4K, Space discovery, Black holes, Galaxies, the Sun, Mars and Oceans.
 *
 * "4D" effects (switchable, and calm with Reduce motion):
 * - Room light: the walls glow with the colours on screen, left and right separately.
 * - Rumble: deep sounds in the soundtrack gently shake the screen (and buzz devices that can vibrate).
 * - Light in the air: drifting motes in front of the screen, brighter when the film is bright.
 * Room light and rumble read the picture and the sound, which browsers only allow when the video's server
 * permits it. When it doesn't, the film plays normally and the theatre uses a calm glow instead.
 */
export type Film = { id: string; title: string; src: string; hd?: string | null; uhd?: string | null; poster?: string | null; credit?: string };

/** The WisMovie library: real NASA films, by shelf. */
const SHELVES = [
  { id: "earth-4k", label: "Earth in 4K" },
  { id: "deep-space", label: "Space discovery" },
  { id: "black-holes", label: "Black holes" },
  { id: "galaxies", label: "Galaxies" },
  { id: "sun", label: "The Sun" },
  { id: "mars", label: "Mars" },
  { id: "oceans", label: "Oceans" },
] as const;
type Shelf = (typeof SHELVES)[number]["id"];
type NasaFilm = { id: string; title: string; date: string; center: string; src: string; hd?: string | null; uhd?: string | null; poster: string | null };
const shelfCache = new Map<string, Film[]>();

export function Theatre({ films: given, start = 0, library = false, onClose }: { films: Film[]; start?: number; library?: boolean; onClose: () => void }) {
  const [shelf, setShelf] = useState<Shelf | null>(library ? "earth-4k" : null);
  const [shelfFilms, setShelfFilms] = useState<Film[] | null>(null);
  const films = shelf && shelfFilms?.length ? shelfFilms : given;
  const [i, setI] = useState(start);
  const film = films[Math.min(i, films.length - 1)];
  const [uhd, setUhd] = useState(false);
  const [fx, setFx] = useState(true);
  const [sound, setSound] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false); // curtains
  const [full, setFull] = useState(false);
  const [cors, setCors] = useState(true); // try reading picture and sound first; fall back if the server says no
  const [idle, setIdle] = useState(false);
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const motes = useRef<HTMLCanvasElement>(null);
  const brightness = useRef(0.3);
  const resumeAt = useRef(0);

  // The library loads each shelf of real films once.
  useEffect(() => {
    if (!shelf) return;
    const cached = shelfCache.get(shelf);
    if (cached) {
      const t = window.setTimeout(() => (setShelfFilms(cached), setI(0)), 0);
      return () => window.clearTimeout(t);
    }
    let live = true;
    fetch(`/api/nasa-videos?topic=${shelf}`)
      .then((r) => (r.ok ? r.json() : { videos: [] }))
      .then((j: { videos?: NasaFilm[] }) => {
        const list = (j.videos ?? []).map((v) => ({ id: v.id, title: v.title, src: v.src, hd: v.hd, uhd: v.uhd, poster: v.poster, credit: `NASA · ${v.center} · ${v.date}` }));
        shelfCache.set(shelf, list);
        if (live) {
          setShelfFilms(list);
          setI(0);
        }
      })
      .catch(() => live && setShelfFilms([]));
    return () => {
      live = false;
    };
  }, [shelf]);

  // Everything else on the page goes quiet while the theatre is open.
  useEffect(() => {
    document.querySelectorAll("video").forEach((v) => v !== video.current && v.pause());
    try {
      window.speechSynthesis?.cancel();
    } catch {}
  }, []);

  // Each film opens with the WisMovie title and its sound, then the screen powers on and the film plays.
  const [ident, setIdent] = useState(false);
  const soundRef = useRef(sound);
  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);
  useEffect(() => {
    const a = window.setTimeout(() => {
      setOpen(false);
      setIdent(!reduce);
      if (!reduce && soundRef.current) playCinemaIdent(0.55);
    }, 0);
    const b = window.setTimeout(() => setIdent(false), reduce ? 0 : 2600);
    const c = window.setTimeout(() => setOpen(true), reduce ? 50 : 2700);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
      window.clearTimeout(c);
    };
  }, [i, reduce]);

  useEffect(() => {
    const v = video.current;
    if (!v || !open) return;
    v.muted = !sound;
    void v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [open, i, cors]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (video.current) video.current.muted = !sound;
  }, [sound]);

  const next = useCallback(() => setI((x) => (x + 1) % films.length), [films.length]);
  const prev = useCallback(() => setI((x) => (x - 1 + films.length) % films.length), [films.length]);
  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().then(() => setPlaying(true)).catch(() => {});
    else {
      v.pause();
      setPlaying(false);
    }
  }, []);

  // Keyboard: space plays and pauses, arrows change film, Esc leaves.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [onClose, toggle, next, prev]);

  // Controls fade away while the film plays and nobody moves.
  useEffect(() => {
    let t = 0;
    const wake = () => {
      setIdle(false);
      window.clearTimeout(t);
      t = window.setTimeout(() => setIdle(true), 2600);
    };
    wake();
    const el = root.current;
    el?.addEventListener("pointermove", wake);
    el?.addEventListener("pointerdown", wake);
    return () => {
      window.clearTimeout(t);
      el?.removeEventListener("pointermove", wake);
      el?.removeEventListener("pointerdown", wake);
    };
  }, []);

  useEffect(() => {
    const on = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  // Room light: sample the picture four times a second (only when the server allows reading it).
  useEffect(() => {
    if (!fx || !cors) return;
    const v = video.current;
    if (!v) return;
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 9;
    const g = c.getContext("2d", { willReadFrequently: true });
    let stopped = false;
    const t = window.setInterval(() => {
      if (stopped || !g || v.paused || v.readyState < 2) return;
      try {
        g.drawImage(v, 0, 0, 16, 9);
        const d = g.getImageData(0, 0, 16, 9).data;
        const avg = (x0: number, x1: number) => {
          let r = 0, gg = 0, b = 0, n = 0;
          for (let y = 0; y < 9; y++)
            for (let x = x0; x < x1; x++) {
              const k = (y * 16 + x) * 4;
              r += d[k];
              gg += d[k + 1];
              b += d[k + 2];
              n++;
            }
          return [r / n, gg / n, b / n];
        };
        const L = avg(0, 5);
        const R = avg(11, 16);
        const all = avg(0, 16);
        brightness.current = (all[0] + all[1] + all[2]) / 765;
        if (left.current) left.current.style.background = `radial-gradient(ellipse 38% 62% at 18% 50%, rgb(${L.map(Math.round).join(" ")} / 0.5), transparent 100%)`;
        if (right.current) right.current.style.background = `radial-gradient(ellipse 38% 62% at 82% 50%, rgb(${R.map(Math.round).join(" ")} / 0.5), transparent 100%)`;
      } catch {
        stopped = true; // the picture can't be read: keep the calm glow
      }
    }, 250);
    return () => window.clearInterval(t);
  }, [fx, cors, i]);

  // Rumble: deep sounds shake the screen a little. The sound is routed through an analyser once per film (a video
  // can only be routed once, and closing the route would silence it), so switching 4D off only stops the shaking.
  const fxOn = useRef(fx);
  const calmMotion = useRef(Boolean(reduce));
  useEffect(() => {
    fxOn.current = fx;
    calmMotion.current = Boolean(reduce);
    if (!fx && screen.current) screen.current.style.translate = "0 0";
  }, [fx, reduce]);
  useEffect(() => {
    if (!cors) return;
    const v = video.current;
    if (!v) return;
    let ctx: AudioContext | null = null;
    let raf = 0;
    const resume = () => void ctx?.resume();
    try {
      ctx = new AudioContext();
      const src = ctx.createMediaElementSource(v);
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      src.connect(an);
      an.connect(ctx.destination);
      void ctx.resume();
      const bins = new Uint8Array(an.frequencyBinCount);
      let calm = 0;
      let last = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!fxOn.current || calmMotion.current) return;
        an.getByteFrequencyData(bins);
        const bass = (bins[1] + bins[2] + bins[3] + bins[4]) / 4 / 255;
        calm = calm * 0.97 + bass * 0.03;
        const hit = bass - calm;
        const el = screen.current;
        if (el) {
          const s = hit > 0.18 ? Math.min(4, hit * 14) : 0;
          el.style.translate = s ? `${(Math.random() - 0.5) * s}px ${(Math.random() - 0.5) * s}px` : "0 0";
        }
        const now = performance.now();
        if (hit > 0.3 && now - last > 900 && "vibrate" in navigator) {
          last = now;
          navigator.vibrate?.(30);
        }
      };
      v.addEventListener("play", resume);
      raf = requestAnimationFrame(tick);
    } catch {
      // Sound can't be read here: the film still plays normally.
    }
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("play", resume);
      void ctx?.close();
    };
  }, [cors, i]);

  // Light in the air in front of the screen.
  useEffect(() => {
    const m = motes.current;
    if (!m) return;
    const fit = () => {
      m.width = m.clientWidth;
      m.height = m.clientHeight;
    };
    fit();
    window.addEventListener("resize", fit);
    const mg = m.getContext("2d");
    const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, v: 0.02 + Math.random() * 0.05, p: Math.random() * 6.28 }));
    let raf = 0;
    let t0 = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      if (mg) {
        mg.clearRect(0, 0, m.width, m.height);
        if (fx) {
          const b = 0.25 + brightness.current * 0.75;
          for (const d of dots) {
            if (!reduce) {
              d.y -= d.v * dt * 0.3;
              d.p += dt;
              if (d.y < -0.02) {
                d.y = 1.02;
                d.x = Math.random();
              }
            }
            mg.globalAlpha = (0.18 + 0.22 * Math.sin(d.p)) * b;
            mg.fillStyle = "#fff6e0";
            mg.beginPath();
            mg.arc(d.x * m.width + Math.sin(d.p * 0.6) * 8, d.y * m.height, d.r, 0, 6.28);
            mg.fill();
          }
          mg.globalAlpha = 1;
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, [fx, reduce]);

  const shelves = SHELVES;
  if (!film)
    return (
      <motion.div role="dialog" aria-modal="true" aria-label="WisMovie" className="fixed inset-0 z-[90] grid place-items-center bg-[#03040c] p-6 text-center text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="grid gap-3">
          <p className="font-display text-h3 font-[700]">{shelfFilms === null && shelf ? "Loading films…" : "Films need an internet connection"}</p>
          <button type="button" onClick={onClose} className="mx-auto h-11 rounded-full bg-white px-5 font-bold text-[#0a0f3d]">Close</button>
        </div>
      </motion.div>
    );

  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`WisMovie: ${film.title}`}
      className={cn("fixed inset-0 z-[90] overflow-hidden bg-[#03040c] text-white", idle && playing && "cursor-none")}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* The room, lit by the film */}
      <div ref={left} className={cn("pointer-events-none absolute inset-0 transition-[background] duration-300", (!fx || !cors) && "theatre-calm-l")} aria-hidden />
      <div ref={right} className={cn("pointer-events-none absolute inset-0 transition-[background] duration-300", (!fx || !cors) && "theatre-calm-r")} aria-hidden />

      {/* The screen */}
      <div className="absolute inset-0 grid place-items-center [perspective:1100px]">
        <motion.div
          ref={screen}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
          className="relative aspect-[2.2/1] w-[min(92vw,190vh)] -translate-y-[4vh] overflow-hidden rounded-[10px] bg-black shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_0_140px_rgb(120_140_255/0.28)]"
        >
          <video
            key={`${film.id}-${cors ? "c" : "n"}-${uhd ? "4k" : "hd"}`}
            ref={video}
            src={(uhd && film.uhd) || film.hd || film.src}
            poster={film.poster ?? undefined}
            crossOrigin={cors ? "anonymous" : undefined}
            playsInline
            onEnded={next}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => {
              if (uhd) setUhd(false);
              else if (cors) setCors(false);
            }}
            onLoadedMetadata={(e) => {
              if (resumeAt.current > 0) {
                e.currentTarget.currentTime = resumeAt.current;
                resumeAt.current = 0;
              }
            }}
            onClick={toggle}
            className="size-full object-cover"
          />
          {/* The screen powers on: a beam of light opens across it, then the picture fills it. */}
          <motion.div className="pointer-events-none absolute inset-0 bg-black" initial={false} animate={{ opacity: open ? 0 : 1 }} transition={{ delay: open && !reduce ? 0.55 : 0, duration: reduce ? 0 : 0.6 }} aria-hidden />
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-[linear-gradient(90deg,transparent,#cfd8ff,#ffffff,#cfd8ff,transparent)] shadow-[0_0_30px_8px_rgb(160_180_255/0.6)]"
            initial={false}
            animate={open && !reduce ? { scaleX: [0, 1, 1], opacity: [1, 1, 0], scaleY: [1, 1, 60] } : { scaleX: 0, opacity: 0 }}
            transition={{ duration: 1.1, times: [0, 0.45, 1], ease: "easeOut" }}
            aria-hidden
          />
          {/* The WisMovie opening before each film. */}
          <AnimatePresence>
            {ident ? (
              <motion.div key={`ident-${film.id}`} className="pointer-events-none absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_50%,#1a1f5c,#03040c_70%)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(10px)" }} transition={{ duration: 0.5 }} aria-hidden>
                <div className="relative overflow-hidden px-6 py-2">
                  <motion.p className="font-display text-[clamp(32px,6vw,84px)] font-[800] tracking-[0.18em] text-white" initial={{ letterSpacing: "0.6em", opacity: 0, filter: "blur(12px)" }} animate={{ letterSpacing: "0.18em", opacity: 1, filter: "blur(0px)" }} transition={{ duration: 1.3, ease: [0.2, 0.8, 0.2, 1] }}>
                    WISMOVIE
                  </motion.p>
                  <motion.span className="absolute inset-y-0 w-1/4 bg-[linear-gradient(100deg,transparent,rgb(255_255_255/0.6),transparent)] mix-blend-overlay" initial={{ left: "-30%", opacity: 0 }} animate={{ left: ["-30%", "120%"], opacity: [0, 1, 0] }} transition={{ delay: 1.1, duration: 0.9 }} />
                </div>
                <motion.p className="absolute bottom-[14%] text-small font-bold tracking-wide text-white/70" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
                  {film.title}
                </motion.p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Light in the air */}
      <canvas ref={motes} className="pointer-events-none absolute inset-0 size-full" aria-hidden />

      {/* Modern recliner rows, lit by blue floor LEDs */}
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[17vh] w-full" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="wm-led" x1="0" x2="1">
            <stop offset="0" stopColor="#3552f0" stopOpacity="0" />
            <stop offset=".5" stopColor="#62e0ff" stopOpacity=".9" />
            <stop offset="1" stopColor="#3552f0" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1].map((row) => {
          const n = 14 + row * 2;
          const w = 1440 / n;
          const top = 64 + row * 44;
          return (
            <g key={row}>
              {Array.from({ length: n }, (_, k) => (
                <path key={k} d={`M${k * w + 10} 170 V${top + 14} q0 -18 18 -18 h${w - 56} q18 0 18 18 V170 Z`} fill={`rgb(10 12 30 / ${0.82 + row * 0.1})`} />
              ))}
              <rect x="0" y={top + 30} width="1440" height="2" fill="url(#wm-led)" opacity={0.55 - row * 0.15} />
            </g>
          );
        })}
      </svg>

      {/* Title and controls */}
      <AnimatePresence>
        {!idle || !playing ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-caption font-bold tracking-wide text-white/60">WisMovie</p>
                <p className="truncate font-display text-h3 font-[700]">{film.title}</p>
                {film.credit ? <p className="text-caption font-semibold text-white/60">{film.credit}</p> : null}
              </div>
              {library ? (
                <div role="tablist" aria-label="Films" className="hidden max-w-[60vw] flex-wrap justify-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur-md md:flex">
                  {shelves.map((x) => (
                    <button key={x.id} type="button" role="tab" aria-selected={shelf === x.id} onClick={() => setShelf(x.id)} className={cn("h-9 rounded-full px-3.5 text-small font-bold", shelf === x.id ? "bg-white text-[#0a0f3d]" : "text-white/85 hover:bg-white/15")}>
                      {x.label}
                    </button>
                  ))}
                </div>
              ) : null}
              <button type="button" onClick={onClose} aria-label="Leave the theatre" className="grid size-11 place-items-center rounded-full bg-white/10 backdrop-blur hover:bg-white/20">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="grid justify-items-center gap-3">
            {films.length > 1 ? (
              <div className="flex max-w-[min(92vw,1100px)] gap-2 overflow-x-auto rounded-2xl bg-white/5 p-2 backdrop-blur-md [scrollbar-width:none]" aria-label="Up next">
                {films.slice(0, 14).map((f, k) => (
                  <button key={f.id} type="button" onClick={() => setI(k)} aria-label={`Play ${f.title}`} aria-current={k === i} className={cn("relative h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-white/10 ring-2 transition", k === i ? "ring-white" : "ring-transparent opacity-70 hover:opacity-100")}>
                    {f.poster ? (
                      // eslint-disable-next-line @next/next/no-img-element -- NASA's own poster frames
                      <img src={f.poster} alt="" className="size-full object-cover" loading="lazy" />
                    ) : null}
                    <span className="absolute inset-x-0 bottom-0 truncate bg-[linear-gradient(transparent,rgb(0_0_0/0.8))] px-1.5 pb-1 pt-3 text-left text-[10px] font-bold">{f.title}</span>
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/10 p-1.5 backdrop-blur-md">
              {films.length > 1 ? <Ctl label="Previous film" onClick={prev} icon={ChevronLeft} /> : null}
              <Ctl label={playing ? "Pause" : "Play"} onClick={toggle} icon={playing ? Pause : Play} big />
              {films.length > 1 ? <Ctl label="Next film" onClick={next} icon={ChevronRight} /> : null}
              <span className="mx-1 h-6 w-px bg-white/20" aria-hidden />
              <Seg on={fx} onClick={() => setFx((x) => !x)} icon={Sparkles} label="4D effects" />
              <span className="mx-1 h-6 w-px bg-white/20" aria-hidden />
              {film.uhd ? (
                <button type="button" aria-pressed={uhd} onClick={() => { resumeAt.current = video.current?.currentTime ?? 0; setUhd((x) => !x); }} title="4K needs a fast connection" className={cn("h-10 rounded-full px-3 text-small font-black tracking-wide", uhd ? "bg-white text-[#0a0f3d]" : "text-white/85 hover:bg-white/15")}>
                  4K
                </button>
              ) : film.hd ? (
                <span className="px-2 text-caption font-black tracking-wide text-white/70">HD</span>
              ) : null}
              <Ctl label={sound ? "Mute" : "Sound on"} onClick={() => setSound((x) => !x)} icon={sound ? Volume2 : VolumeX} />
              <Ctl
                label={full ? "Exit full screen" : "Full screen"}
                onClick={() => (document.fullscreenElement ? void document.exitFullscreen() : void root.current?.requestFullscreen?.().catch(() => {}))}
                icon={full ? Minimize2 : Maximize2}
              />
            </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

function Ctl({ label, onClick, icon: Icon, big }: { label: string; onClick: () => void; icon: typeof Play; big?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cn("grid place-items-center rounded-full hover:bg-white/15", big ? "size-12 bg-white text-[#0a0f3d] hover:bg-white/90" : "size-10")}>
      <Icon className={big ? "size-5" : "size-[18px]"} aria-hidden />
    </button>
  );
}

function Seg({ on, onClick, icon: Icon, label }: { on: boolean; onClick: () => void; icon: typeof Play; label: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-small font-bold", on ? "bg-white text-[#0a0f3d]" : "text-white/85 hover:bg-white/15")}>
      <Icon className="size-4" aria-hidden /> {label}
    </button>
  );
}
