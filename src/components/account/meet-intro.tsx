"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PersonAvatar, type AvatarLook } from "@/components/art/avatar";

const MET_KEY = "wisdawn-met";

/** Has this device already met this person? (So the first meeting is a moment, and later visits are quick.) */
function firstMeeting(who: string) {
  try {
    const met = JSON.parse(localStorage.getItem(MET_KEY) ?? "[]") as string[];
    if (met.includes(who)) return false;
    localStorage.setItem(MET_KEY, JSON.stringify([...met, who].slice(-300)));
    return true;
  } catch {
    return false;
  }
}

/**
 * The first time you open someone's Wisdawn account card (by scanning it or from a link), two lights glide in,
 * meet in the middle and ripple out, and their avatar and name rise into view. About three seconds; tap to skip.
 * Calm motion and reduced-motion settings get a simple fade instead.
 */
export function MeetIntro({ who, name, handle, look }: { who: string; name: string; handle?: string; look?: AvatarLook }) {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const t0 = window.setTimeout(() => {
      if (who && firstMeeting(who)) setShow(true);
    }, 0);
    return () => window.clearTimeout(t0);
  }, [who]);
  useEffect(() => {
    if (!show) return;
    const calm = reduce || document.documentElement.classList.contains("calm-motion");
    const buzz = window.setTimeout(() => navigator.vibrate?.(25), calm ? 0 : 820);
    const t = window.setTimeout(() => setShow(false), calm ? 1600 : 3600);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(buzz);
    };
  }, [show, reduce]);
  const calm = Boolean(reduce);
  const first = name.split(" ")[0];
  return (
    <AnimatePresence>
      {show ? (
        <motion.button
          type="button"
          onClick={() => setShow(false)}
          aria-label={`You met ${name}. Tap to continue.`}
          className="fixed inset-0 z-[80] grid place-items-center overflow-hidden bg-[radial-gradient(80%_70%_at_50%_45%,#1b2a8f_0%,#0a0f3d_55%,#04061d_100%)] text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45 } }}
        >
          {!calm ? (
            <>
              {/* Two lights glide in from each side and meet. */}
              {[-1, 1].map((side) => (
                <motion.span
                  key={side}
                  className="absolute left-1/2 top-[42%] size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#9fd8ff_35%,rgba(80,140,255,0)_70%)] blur-[1px]"
                  initial={{ x: `${side * 60}vw`, scale: 0.6, opacity: 0 }}
                  animate={{ x: 0, scale: [0.6, 1, 1.6], opacity: [0, 1, 0] }}
                  transition={{ duration: 0.95, times: [0, 0.82, 1], ease: [0.2, 0.8, 0.2, 1] }}
                />
              ))}
              {/* The ripple where they meet. */}
              {[0, 0.14, 0.28].map((d) => (
                <motion.span
                  key={d}
                  className="absolute left-1/2 top-[42%] size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#9fd8ff]/70"
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={{ scale: 5.5, opacity: [0, 0.9, 0] }}
                  transition={{ delay: 0.8 + d, duration: 1.3, ease: "easeOut" }}
                />
              ))}
            </>
          ) : null}
          <motion.span
            className="relative grid justify-items-center gap-4 px-6 text-center"
            initial={{ opacity: 0, y: calm ? 0 : 24, scale: calm ? 1 : 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: calm ? 0 : 0.95, type: "spring", stiffness: 220, damping: 22 }}
          >
            <span className="relative rounded-full p-[4px]">
              <motion.span
                className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#f3d48b,#9fd8ff,#6ff3c4,#c9b6ff,#f3d48b)]"
                animate={calm ? undefined : { rotate: 360 }}
                transition={{ duration: 2.4, ease: "linear", repeat: Infinity }}
              />
              <span className="relative block overflow-hidden rounded-full bg-[#0b1040] shadow-[0_0_60px_10px_rgba(120,180,255,0.35)]">
                <PersonAvatar name={name} look={look} size={148} />
              </span>
            </span>
            <span className="grid gap-1">
              <span className="text-small font-extrabold tracking-[0.2em] text-[#9fd8ff]">YOU JUST MET</span>
              <span className="font-display text-[clamp(28px,6vw,44px)] font-[700] leading-tight">{name}</span>
              {handle ? <span className="font-bold text-white/70">@{handle}</span> : null}
            </span>
            <span className="text-small font-semibold text-white/60">Add {first} as a friend to chat and call on WisTalk.</span>
          </motion.span>
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
