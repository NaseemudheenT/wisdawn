"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { useToast } from "@/components/ui/overlays";
import { pauseSpeech, replaySpeech, resumeSpeech, speechLabel, speechState, stopSpeech, subscribeSpeech } from "@/lib/speech";

/**
 * The small player that appears while Wisdawn is reading aloud: Pause, Resume, Replay and Stop for every
 * learning voice (lessons, stories, books, dialogues, the dictionary). It also shows a clear message when
 * audio is unavailable or fails, and stops speech when the learner leaves the page.
 */
export function SpeechBar() {
  const state = useSyncExternalStore(subscribeSpeech, speechState, () => "idle" as const);
  const label = useSyncExternalStore(subscribeSpeech, speechLabel, () => "");
  const { toast } = useToast();
  const pathname = usePathname();

  // A new page never inherits the last page's voice.
  useEffect(() => () => stopSpeech(), [pathname]);

  useEffect(() => {
    const onProblem = (e: Event) => toast({ title: "Audio unavailable", body: String((e as CustomEvent).detail ?? ""), tone: "warn" });
    window.addEventListener("wisdawn:audio-problem", onProblem);
    // Leaving the page or hiding the app stops the voice, so nothing keeps talking in the background.
    const onHide = () => document.visibilityState === "hidden" && stopSpeech();
    const onLeave = () => stopSpeech();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onLeave);
    window.addEventListener("popstate", onLeave);
    return () => {
      window.removeEventListener("wisdawn:audio-problem", onProblem);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onLeave);
      window.removeEventListener("popstate", onLeave);
    };
  }, [toast]);

  return (
    <AnimatePresence>
      {state !== "idle" ? (
        <motion.div
          key="speech"
          initial={{ y: 24, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          role="region"
          aria-label="Read aloud controls"
          className="fixed bottom-24 left-1/2 z-[58] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#101826]/92 py-1.5 pl-3 pr-1.5 text-white shadow-float ring-1 ring-white/10 backdrop-blur-xl lg:bottom-6"
        >
          <span className="grid size-7 place-items-center rounded-full bg-[#1fa8f0]">
            <Volume2 className={state === "playing" ? "size-4 animate-pulse" : "size-4"} aria-hidden />
          </span>
          <span className="max-w-[46vw] truncate text-small font-bold sm:max-w-[260px]" aria-live="polite">
            {state === "paused" ? "Paused · " : ""}
            {label || "Reading aloud"}
          </span>
          {state === "playing" ? (
            <button type="button" onClick={pauseSpeech} aria-label="Pause" className="grid size-9 place-items-center rounded-full hover:bg-white/12">
              <Pause className="size-4" aria-hidden />
            </button>
          ) : (
            <button type="button" onClick={resumeSpeech} aria-label="Resume" className="grid size-9 place-items-center rounded-full hover:bg-white/12">
              <Play className="size-4" aria-hidden />
            </button>
          )}
          <button type="button" onClick={replaySpeech} aria-label="Replay from the start" className="grid size-9 place-items-center rounded-full hover:bg-white/12">
            <RotateCcw className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={stopSpeech} aria-label="Stop" className="grid size-9 place-items-center rounded-full bg-white/10 hover:bg-white/20">
            <Square className="size-3.5 fill-current" aria-hidden />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
