"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, Check, ShieldCheck, X } from "lucide-react";
import { FaceIdGlyph } from "@/components/account/face-id";
import { cameraStatus, matchFace, matchFaceNow, openCamera, preloadFaceModels, saveFace, scanLiveFace, type ScanStep } from "@/lib/face-sign-in";
import { cn } from "@/lib/cn";

type Mode = { kind: "enrol"; accountId: string } | { kind: "signin"; accountIds: string[] };
type Phase = "explain" | "blocked" | "starting" | "scanning" | "done" | "nomatch" | "error";

const STEP_TEXT: Record<ScanStep, string> = {
  looking: "Look straight at the camera",
  hold: "Hold still…",
  blink: "Now blink once",
  done: "Got it",
};
/** How much of the ring is lit at each step of the scan. */
const STEP_PROGRESS: Record<ScanStep, number> = { looking: 0.08, hold: 0.5, blink: 0.82, done: 1 };
const TICKS = 72;

/**
 * The scan ring: 72 fine ticks around the camera circle, like a lens bezel. While Wisdawn looks for a face a soft
 * wave runs round the unlit ticks; each step of the scan (found you, hold still, blink) lights more of the ring in
 * Wisdawn's cyan and violet, all of it midnight blue when done, red when it didn't work.
 */
function ScanRing({ progress, tone, toward }: { progress: number; tone: "idle" | "scan" | "done" | "fail"; toward?: number | null }) {
  const lit = Math.round(progress * TICKS);
  // The ticks facing the way the head is turned glow brighter, so the ring answers every movement.
  const near = (a: number) => toward != null && Math.abs(Math.atan2(Math.sin(a - toward), Math.cos(a - toward))) < 0.5;
  return (
    <svg viewBox="0 0 256 256" className="pointer-events-none absolute -inset-4 size-[calc(100%+2rem)]" aria-hidden>
      {Array.from({ length: TICKS }, (_, i) => {
        const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
        const on = tone === "done" || tone === "fail" || i < lit;
        const color = tone === "done" ? `hsl(${222 + (i / TICKS) * 18} 90% ${62 + (i / TICKS) * 8}%)` : tone === "fail" ? "#ff6b6b" : `hsl(${196 + (i / TICKS) * 54} 95% ${66 - (i / TICKS) * 6}%)`;
        return (
          <line
            key={i}
            x1={128 + Math.cos(a) * 117}
            y1={128 + Math.sin(a) * 117}
            x2={128 + Math.cos(a) * (on ? 127 : 124)}
            y2={128 + Math.sin(a) * (on ? 127 : 124)}
            strokeWidth={2.4}
            strokeLinecap="round"
            stroke={on ? color : "currentColor"}
            className={cn("text-white transition-[stroke,opacity] duration-300", on ? "opacity-100" : tone === "scan" ? (near(a) ? "opacity-90" : "cam-tick") : "opacity-25")}
            style={{ transitionDelay: on && tone === "scan" ? `${(i % 24) * 12}ms` : undefined, animationDelay: `${(i / TICKS) * 1.8}s` }}
          />
        );
      })}
    </svg>
  );
}

/** Thin corner brackets that follow the face the camera found (or rest in the middle until it finds one). */
function FaceFrame({ box }: { box: { x: number; y: number; w: number; h: number } | null }) {
  const b = box ?? { x: 0.24, y: 0.2, w: 0.52, h: 0.6 };
  const c = "absolute size-5 border-white/90";
  return (
    <span
      className={cn("pointer-events-none absolute transition-all duration-200 ease-out", box ? "opacity-100" : "opacity-45")}
      style={{ left: `${(1 - b.x - b.w) * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
      aria-hidden
    >
      <span className={cn(c, "left-0 top-0 rounded-tl-xl border-l-2 border-t-2")} />
      <span className={cn(c, "right-0 top-0 rounded-tr-xl border-r-2 border-t-2")} />
      <span className={cn(c, "bottom-0 left-0 rounded-bl-xl border-b-2 border-l-2")} />
      <span className={cn(c, "bottom-0 right-0 rounded-br-xl border-b-2 border-r-2")} />
    </span>
  );
}

/**
 * The camera face sheet. It explains what happens before the browser asks for the camera, shows the live
 * picture in a scanning ring with the next instruction (look, hold still, blink), and then either saves the
 * face (set-up) or finds whose face it is (sign-in). The camera turns off as soon as it is done.
 */
export function CameraFace({ mode, onDone, onClose, auto = false }: { mode: Mode; onDone: (accountId: string) => void; onClose: () => void; auto?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("explain");
  const [step, setStep] = useState<ScanStep>("looking");
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  // Each start of the camera is one session. The session runs until the scan is done or the sheet closes; changing
  // what the sheet shows (starting, scanning) never stops it. (It used to re-run on every phase change, and its
  // clean-up switched the camera off the moment scanning began: the picture went black.)
  const [session, setSession] = useState(0);
  const [fail, setFail] = useState("");
  const stop = useRef<(() => void) | null>(null);
  const abort = useRef<AbortController | null>(null);
  const modeRef = useRef(mode);
  const doneRef = useRef(onDone);
  useEffect(() => {
    modeRef.current = mode;
    doneRef.current = onDone;
  });
  const start = () => {
    setStep("looking");
    setBox(null);
    setPhase("starting");
    setSession((n) => n + 1);
  };

  // Already allowed (and opened automatically): skip the explanation.
  useEffect(() => {
    let live = true;
    void cameraStatus().then((s) => {
      if (!live) return;
      if (s === "denied") setPhase("blocked");
      else if (s === "granted" && auto) {
        setPhase("starting");
        setSession((n) => n + 1);
      }
    });
    return () => {
      live = false;
    };
  }, [auto]);

  useEffect(() => {
    if (!session) return;
    const ac = new AbortController();
    abort.current = ac;
    (async () => {
      try {
        // The camera circle appears as the intro fades out: wait for it (briefly) before opening the camera.
        let v = video.current;
        for (let i = 0; !v && i < 80 && !ac.signal.aborted; i++) {
          await new Promise((r) => setTimeout(r, 25));
          v = video.current;
        }
        if (ac.signal.aborted) return;
        if (!v) throw new Error("No camera view");
        // The face models load while the camera opens, not after.
        preloadFaceModels();
        stop.current = await openCamera(v);
        if (ac.signal.aborted) {
          stop.current?.();
          stop.current = null;
          return;
        }
        setPhase("scanning");
        const m0 = modeRef.current;
        let d: Float32Array;
        try {
          d = await scanLiveFace(
            v,
            (s, info) => {
              setStep(s);
              setBox(info?.box ?? null);
            },
            ac.signal,
            25_000,
            // Sign-in: three readings, then the face is checked at once; setting up takes a few more for a firm record.
            m0.kind === "enrol" ? { samples: 5 } : { samples: 3, gate: (x) => matchFaceNow(x, m0.accountIds) !== null },
          );
        } catch (e) {
          if (e instanceof Error && e.message === "nomatch") {
            stop.current?.();
            stop.current = null;
            setPhase("nomatch");
            return;
          }
          throw e;
        }
        stop.current?.();
        stop.current = null;
        const m = modeRef.current;
        if (m.kind === "enrol") {
          saveFace(m.accountId, d);
          setPhase("done");
        } else {
          const id = await matchFace(d, m.accountIds);
          if (id) {
            setPhase("done");
            window.setTimeout(() => doneRef.current(id), 250);
          } else setPhase("nomatch");
        }
      } catch (e) {
        stop.current?.();
        stop.current = null;
        if (ac.signal.aborted) return;
        const name = e instanceof Error ? e.name : "";
        setFail(name === "NotAllowedError" ? "" : name === "NotReadableError" ? "Another app is using the camera. Close it and try again." : name === "NotFoundError" || name === "OverconstrainedError" ? "No camera was found on this device." : e instanceof Error && e.message ? e.message : "");
        setPhase(name === "NotAllowedError" ? "blocked" : "error");
      }
    })();
    return () => {
      ac.abort();
      stop.current?.();
      stop.current = null;
    };
  }, [session]);

  const close = () => {
    abort.current?.abort();
    stop.current?.();
    onClose();
  };
  const retry = start;

  const enrol = mode.kind === "enrol";
  const cx = box ? 1 - (box.x + box.w / 2) : 0.5;
  const cy = box ? box.y + box.h / 2 : 0.5;
  const toward = box && Math.hypot(cx - 0.5, cy - 0.5) > 0.035 ? Math.atan2(cy - 0.5, cx - 0.5) : null;
  const heading =
    phase === "explain"
      ? enrol
        ? "Set up Wisdawn Face"
        : "Sign in with your face"
      : phase === "starting"
        ? "Getting the camera ready"
        : phase === "scanning"
          ? step === "looking"
            ? "Position your face in the circle"
            : STEP_TEXT[step]
          : phase === "done"
            ? enrol
              ? "Wisdawn Face is set up"
              : "Welcome back"
            : phase === "nomatch"
              ? "This face isn't set up here"
              : phase === "blocked"
                ? "The camera is blocked"
                : "The camera couldn't start";
  const body =
    phase === "explain"
      ? "First, position your face in the circle. Then hold still, and blink once when asked, so a photo can't open your account."
      : phase === "scanning"
        ? step === "looking"
          ? "Look straight at the camera, in good light."
          : step === "hold"
            ? "Keep your head still for a moment."
            : step === "blink"
              ? "One natural blink."
              : ""
        : phase === "done"
          ? enrol
            ? "Next time, just look at your camera to open your account on this device."
            : ""
          : phase === "blocked"
            ? "Open your browser's site settings (the icon next to the address), allow the Camera, then try again."
            : phase === "nomatch" || phase === "error"
              ? fail || "Good light on your face helps. You can also use your password or a passkey."
              : "";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cam-title"
      className="fixed inset-0 z-[92] overflow-y-auto bg-[radial-gradient(120%_70%_at_50%_0%,#1a2a78_0%,#0a1240_45%,#040716_100%)] text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <button type="button" onClick={close} aria-label="Close" className="absolute right-[max(16px,env(safe-area-inset-right))] top-[max(16px,env(safe-area-inset-top))] z-10 grid size-10 place-items-center rounded-full bg-white/10 text-white/85 backdrop-blur hover:bg-white/20">
        <X className="size-5" aria-hidden />
      </button>
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center gap-7 px-6 py-16 text-center">
        <AnimatePresence mode="wait" initial={false}>
          {phase === "explain" ? (
            <motion.div key="glyph" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="grid size-40 place-items-center rounded-[44px] bg-white/[0.06] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]">
              <FaceIdGlyph state="idle" size={104} />
            </motion.div>
          ) : (
            <motion.div key="lens" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 26 }} className="relative size-[min(72vw,300px)]">
              <ScanRing progress={phase === "done" ? 1 : phase === "scanning" ? STEP_PROGRESS[step] : 0} tone={phase === "done" ? "done" : phase === "nomatch" || phase === "error" ? "fail" : phase === "scanning" ? "scan" : "idle"} toward={phase === "scanning" ? toward : null} />
              <div className="relative size-full overflow-hidden rounded-full bg-[#070b22] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),0_30px_80px_rgb(2_4_20/0.6)] [transform:translateZ(0)]">
                <video ref={video} className={cn("size-full scale-x-[-1] object-cover transition-opacity duration-500", phase === "scanning" || phase === "done" ? "opacity-100" : "opacity-0")} muted playsInline autoPlay aria-hidden />
                {phase === "scanning" ? (
                  <>
                    <span className="cam-scanline pointer-events-none absolute inset-x-0 h-16" aria-hidden />
                    <FaceFrame box={box} />
                  </>
                ) : null}
                {phase !== "scanning" && phase !== "done" ? (
                  <span className="absolute inset-0 grid place-items-center text-white/60">
                    <Camera className="size-12" strokeWidth={1.5} aria-hidden />
                  </span>
                ) : null}
                <AnimatePresence>
                  {phase === "done" ? (
                    <motion.span className="absolute inset-0 grid place-items-center bg-[#0b1240]/85 text-[#cfe0ff] backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>
                        <Check className="size-20" strokeWidth={2.4} aria-hidden />
                      </motion.span>
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-2">
          <h2 id="cam-title" className="font-display text-[clamp(26px,6vw,34px)] font-[700] leading-tight tracking-[-0.01em]" aria-live="polite">
            {heading}
          </h2>
          {body ? <p className="mx-auto max-w-sm text-[17px] font-medium leading-snug text-white/70">{body}</p> : null}
        </div>

        {phase === "explain" ? (
          <div className="grid w-full max-w-xs gap-2">
            <p className="flex items-start gap-2 text-left text-small font-medium text-white/60">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#8fb4ff]" aria-hidden />
              Your face becomes numbers kept only on this device. No photo is saved and nothing is uploaded.
            </p>
            <button type="button" autoFocus onClick={start} className="mt-2 h-13 min-h-12 rounded-full bg-white text-[17px] font-bold text-[#0a1240] transition-transform active:scale-[0.98]">
              Get started
            </button>
            <button type="button" onClick={close} className="h-11 rounded-full text-[16px] font-semibold text-white/75 hover:bg-white/10">
              Not now
            </button>
          </div>
        ) : phase === "done" && enrol ? (
          <button type="button" autoFocus onClick={() => mode.kind === "enrol" && onDone(mode.accountId)} className="h-12 w-full max-w-xs rounded-full bg-white text-[17px] font-bold text-[#0a1240] transition-transform active:scale-[0.98]">
            Done
          </button>
        ) : phase === "nomatch" || phase === "error" ? (
          <button type="button" onClick={retry} className="h-12 w-full max-w-xs rounded-full bg-white text-[17px] font-bold text-[#0a1240]">
            Try again
          </button>
        ) : null}
      </div>
    </motion.div>
  );
}
