"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, Check, ShieldCheck, X } from "lucide-react";
import { cameraStatus, matchFace, openCamera, saveFace, scanLiveFace, type ScanStep } from "@/lib/face-sign-in";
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
function ScanRing({ progress, tone }: { progress: number; tone: "idle" | "scan" | "done" | "fail" }) {
  const lit = Math.round(progress * TICKS);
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
            className={cn("transition-[stroke,opacity] duration-300", on ? "opacity-100" : tone === "scan" ? "cam-tick text-fg-3" : "text-fg-3 opacity-30")}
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
        const v = video.current;
        if (!v) throw new Error("No camera view");
        stop.current = await openCamera(v);
        if (ac.signal.aborted) {
          stop.current?.();
          stop.current = null;
          return;
        }
        setPhase("scanning");
        const d = await scanLiveFace(
          v,
          (s, info) => {
            setStep(s);
            setBox(info?.box ?? null);
          },
          ac.signal,
        );
        stop.current?.();
        stop.current = null;
        const m = modeRef.current;
        if (m.kind === "enrol") {
          saveFace(m.accountId, d);
          setPhase("done");
          window.setTimeout(() => doneRef.current(m.accountId), 700);
        } else {
          const id = await matchFace(d, m.accountIds);
          if (id) {
            setPhase("done");
            window.setTimeout(() => doneRef.current(id), 600);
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

  return (
    <motion.div className="fixed inset-0 z-[92] grid place-items-end bg-black/45 p-3 backdrop-blur-[2px] sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cam-title"
        initial={{ y: 40, scale: 0.97, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 360, damping: 32 }}
        className="glass no-card-in relative w-full max-w-sm rounded-[30px] p-6 text-center"
      >
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full hover:bg-subtle">
          <X className="size-5" aria-hidden />
        </button>
        <h2 id="cam-title" className="font-display text-h2 font-[700]">
          {mode.kind === "enrol" ? "Set up face sign-in" : "Sign in with your face"}
        </h2>

        <div className="relative mx-auto mt-7 size-56">
          <ScanRing progress={phase === "done" ? 1 : phase === "scanning" ? STEP_PROGRESS[step] : 0} tone={phase === "done" ? "done" : phase === "nomatch" || phase === "error" ? "fail" : phase === "scanning" ? "scan" : "idle"} />
          <div className="relative size-full overflow-hidden rounded-full bg-[#070b22] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] [transform:translateZ(0)]">
            <video ref={video} className={cn("size-full scale-x-[-1] object-cover transition-opacity duration-500", phase === "scanning" || phase === "done" ? "opacity-100" : "opacity-0")} muted playsInline autoPlay aria-hidden />
            {phase === "scanning" ? (
              <>
                <span className="cam-scanline pointer-events-none absolute inset-x-0 h-16" aria-hidden />
                <FaceFrame box={box} />
              </>
            ) : null}
            {phase !== "scanning" && phase !== "done" ? (
              <span className="absolute inset-0 grid place-items-center text-white/70">
                <Camera className="size-12" strokeWidth={1.6} aria-hidden />
              </span>
            ) : null}
            <AnimatePresence>
              {phase === "done" ? (
                <motion.span className="absolute inset-0 grid place-items-center bg-[#0b1240]/85 text-[#cfe0ff] backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>
                    <Check className="size-16" strokeWidth={2.6} aria-hidden />
                  </motion.span>
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-4 min-h-6 font-display text-lead font-[650]" aria-live="polite">
          {phase === "explain"
            ? ""
            : phase === "starting"
              ? "Getting the camera ready…"
              : phase === "scanning"
                ? STEP_TEXT[step]
                : phase === "done"
                  ? mode.kind === "enrol"
                    ? "Your face is set up"
                    : "Welcome back"
                  : phase === "nomatch"
                    ? "This face is not set up on this device"
                    : phase === "blocked"
                      ? "The camera is blocked"
                      : "The camera could not start"}
        </p>

        {phase === "explain" ? (
          <div className="mt-1 grid gap-3 text-left">
            <p className="flex gap-2 text-small font-medium text-fg-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#5b7cff]" aria-hidden />
              Wisdawn will ask to use your camera. Your face is turned into numbers and kept only on this device: no
              photo is saved and nothing is uploaded. You will be asked to blink, so a photo of you cannot open it.
            </p>
            <button type="button" autoFocus onClick={start} className="h-12 rounded-xl bg-brand font-bold text-white transition-transform active:scale-[0.98]">
              Allow camera and {mode.kind === "enrol" ? "set up" : "sign in"}
            </button>
            <button type="button" onClick={close} className="h-11 rounded-xl font-bold text-fg-2 hover:bg-subtle">
              Not now
            </button>
          </div>
        ) : phase === "blocked" ? (
          <p className="mt-1 text-small font-medium text-fg-2">
            To use face sign-in, open your browser&apos;s site settings (the icon next to the address) and allow the Camera, then try again.
          </p>
        ) : phase === "nomatch" || phase === "error" ? (
          <div className="mt-3 grid gap-2">
            <button type="button" onClick={retry} className="h-12 rounded-xl bg-brand font-bold text-white">
              Try again
            </button>
            <p className="text-caption font-semibold text-fg-3">{fail || "Good light on your face helps. You can also use your password or a passkey."}</p>
          </div>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
