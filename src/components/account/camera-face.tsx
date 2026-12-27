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

        <div className="relative mx-auto mt-5 size-56">
          {/* scanning ring */}
          <div className={cn("absolute inset-0 rounded-full p-[5px]", phase === "scanning" ? "cam-ring" : phase === "done" ? "bg-ok" : "bg-line")}>
            <div className="relative size-full overflow-hidden rounded-full bg-[#0b1230]">
              <video ref={video} className={cn("size-full scale-x-[-1] object-cover transition-opacity", phase === "scanning" || phase === "done" ? "opacity-100" : "opacity-0")} muted playsInline autoPlay aria-hidden />
              {box && phase === "scanning" ? (
                <span
                  className="absolute rounded-[40%] border-2 border-white/80 transition-all duration-150"
                  style={{ left: `${(1 - box.x - box.w) * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
                  aria-hidden
                />
              ) : null}
              {phase !== "scanning" && phase !== "done" ? (
                <span className="absolute inset-0 grid place-items-center text-white/80">
                  <Camera className="size-14" aria-hidden />
                </span>
              ) : null}
              <AnimatePresence>
                {phase === "done" ? (
                  <motion.span className="absolute inset-0 grid place-items-center bg-ok/70 text-white" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
                    <Check className="size-20" strokeWidth={3} aria-hidden />
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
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
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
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
