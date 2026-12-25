"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Orbit, Pause, Play, Sparkles, Tv, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * WisMovie: a theatre for real films (NASA footage, approved community videos).
 *
 * Two screens:
 * - Cinema: a wide screen in a dark hall, with curtains that open, rows of seats and the room lit by the film.
 * - Planetarium: the film projected onto a dome overhead, inside a slowly turning sky of stars.
 *
 * "4D" effects (switchable, and calm with Reduce motion):
 * - Room light: the walls glow with the colours on screen, left and right separately.
 * - Rumble: deep sounds in the soundtrack gently shake the screen (and buzz devices that can vibrate).
 * - Light in the air: drifting motes in front of the screen, brighter when the film is bright.
 * Room light and rumble read the picture and the sound, which browsers only allow when the video's server
 * permits it. When it doesn't, the film plays normally and the theatre uses a calm glow instead.
 */
export type Film = { id: string; title: string; src: string; hd?: string | null; uhd?: string | null; poster?: string | null; credit?: string };
type Mode = "cinema" | "dome";

/** The WisMovie library: real NASA films. The planetarium shows only space; oceans play on the cinema screen. */
const SHELVES = [
  { id: "earth-4k", label: "Earth in 4K", dome: true },
  { id: "deep-space", label: "Deep space", dome: true },
  { id: "sun", label: "The Sun", dome: true },
  { id: "oceans", label: "Oceans", dome: false },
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
  const [mode, setMode] = useState<Mode>(library ? "dome" : "cinema");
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
  const stars = useRef<HTMLCanvasElement>(null);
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

  // Curtains open a moment after the theatre appears, and again for each new film.
  useEffect(() => {
    const a = window.setTimeout(() => setOpen(false), 0);
    const b = window.setTimeout(() => setOpen(true), reduce ? 50 : 700);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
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

  // Light in the air, and the planetarium's turning sky.
  useEffect(() => {
    const m = motes.current;
    const s = stars.current;
    if (!m || !s) return;
    const fit = () => {
      for (const c of [m, s]) {
        c.width = c.clientWidth;
        c.height = c.clientHeight;
      }
    };
    fit();
    window.addEventListener("resize", fit);
    const mg = m.getContext("2d");
    const sg = s.getContext("2d");
    const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, v: 0.02 + Math.random() * 0.05, p: Math.random() * 6.28 }));
    const sky = Array.from({ length: 420 }, () => ({ a: Math.random() * 6.28, d: Math.sqrt(Math.random()), r: Math.random() < 0.08 ? 1.6 : 0.8, tw: Math.random() * 6.28 }));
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
      if (sg) {
        sg.clearRect(0, 0, s.width, s.height);
        if (mode === "dome") {
          const cx = s.width / 2;
          const cy = s.height * 0.95;
          const R = Math.hypot(s.width, s.height);
          const turn = reduce ? 0 : now / 1000 / 240;
          for (const st of sky) {
            const a = st.a + turn;
            const x = cx + Math.cos(a) * st.d * R;
            const y = cy + Math.sin(a) * st.d * R * 0.8;
            sg.globalAlpha = 0.45 + 0.4 * Math.sin(st.tw + now / 900);
            sg.fillStyle = "#e8eeff";
            sg.fillRect(x, y, st.r, st.r);
          }
          sg.globalAlpha = 1;
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, [fx, mode, reduce]);

  const dome = mode === "dome";
  const shelves = SHELVES.filter((x) => !dome || x.dome);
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
      {/* The planetarium's sky */}
      <canvas ref={stars} className={cn("absolute inset-0 size-full transition-opacity duration-700", dome ? "opacity-100" : "opacity-0")} aria-hidden />
      {/* The room, lit by the film */}
      <div ref={left} className={cn("pointer-events-none absolute inset-0 transition-[background] duration-300", (!fx || !cors) && "theatre-calm-l")} aria-hidden />
      <div ref={right} className={cn("pointer-events-none absolute inset-0 transition-[background] duration-300", (!fx || !cors) && "theatre-calm-r")} aria-hidden />

      {/* The screen */}
      <div className="absolute inset-0 grid place-items-center [perspective:1100px]">
        <motion.div
          ref={screen}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, rotateX: dome ? 30 : 0 }}
          animate={{ opacity: 1, scale: 1, rotateX: dome ? 34 : 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
          className={cn(
            "relative overflow-hidden bg-black shadow-[0_0_120px_rgb(120_140_255/0.25)]",
            dome ? "aspect-square w-[min(96vh,86vw)] -translate-y-[10vh] rounded-full" : "aspect-video w-[min(88vw,150vh)] rounded-[14px]",
          )}
          style={{ transformOrigin: "50% 100%" }}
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
            className={cn("size-full", dome ? "scale-[1.18] object-cover" : "object-contain")}
          />
          {dome ? <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_90px_40px_rgb(3_4_12/0.95)]" aria-hidden /> : null}
          {/* Curtains */}
          {!dome ? (
            <>
              <motion.div className="theatre-curtain absolute inset-y-0 left-0 w-1/2 origin-left" animate={{ scaleX: open ? 0.04 : 1 }} transition={{ duration: reduce ? 0 : 1.4, ease: [0.65, 0, 0.35, 1] }} aria-hidden />
              <motion.div className="theatre-curtain absolute inset-y-0 right-0 w-1/2 origin-right" animate={{ scaleX: open ? 0.04 : 1 }} transition={{ duration: reduce ? 0 : 1.4, ease: [0.65, 0, 0.35, 1] }} aria-hidden />
            </>
          ) : null}
        </motion.div>
      </div>

      {/* Light in the air */}
      <canvas ref={motes} className="pointer-events-none absolute inset-0 size-full" aria-hidden />

      {/* Rows of seats */}
      {!dome ? (
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[16vh] w-full" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden>
          {[0, 1, 2].map((row) => (
            <g key={row} fill={`rgb(8 10 26 / ${0.75 + row * 0.1})`}>
              {Array.from({ length: 18 + row * 2 }, (_, k) => {
                const w = 1440 / (18 + row * 2);
                return <path key={k} d={`M${k * w + 6} 160 V${70 + row * 30} q0 -16 16 -16 h${w - 44} q16 0 16 16 V160 Z`} />;
              })}
            </g>
          ))}
        </svg>
      ) : null}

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
              <button type="button" onClick={onClose} aria-label="Leave the theatre" className="grid size-11 place-items-center rounded-full bg-white/10 backdrop-blur hover:bg-white/20">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {library ? (
              <div role="tablist" aria-label="Films" className="mx-auto -mt-8 flex flex-wrap justify-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur-md">
                {shelves.map((x) => (
                  <button key={x.id} type="button" role="tab" aria-selected={shelf === x.id} onClick={() => setShelf(x.id)} className={cn("h-9 rounded-full px-3.5 text-small font-bold", shelf === x.id ? "bg-white text-[#0a0f3d]" : "text-white/85 hover:bg-white/15")}>
                    {x.label}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/10 p-1.5 backdrop-blur-md">
              {films.length > 1 ? <Ctl label="Previous film" onClick={prev} icon={ChevronLeft} /> : null}
              <Ctl label={playing ? "Pause" : "Play"} onClick={toggle} icon={playing ? Pause : Play} big />
              {films.length > 1 ? <Ctl label="Next film" onClick={next} icon={ChevronRight} /> : null}
              <span className="mx-1 h-6 w-px bg-white/20" aria-hidden />
              <Seg on={!dome} onClick={() => setMode("cinema")} icon={Tv} label="Cinema" />
              <Seg
                on={dome}
                onClick={() => {
                  setMode("dome");
                  if (shelf === "oceans") setShelf("earth-4k");
                }}
                icon={Orbit}
                label="Planetarium"
              />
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
