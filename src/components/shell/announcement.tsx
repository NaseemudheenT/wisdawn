"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Megaphone, X } from "lucide-react";
import { currentAnnouncement, type Announcement } from "@/lib/cloud";

const SEEN = "wisdawn-announcement-seen";

/** The owner's announcement, shown once to everyone (until they close it), checked every 15 minutes. */
export function AnnouncementBanner() {
  const [a, setA] = useState<Announcement | null>(null);
  useEffect(() => {
    let live = true;
    const load = () =>
      currentAnnouncement().then((x) => {
        if (!live || !x) return;
        try {
          if (localStorage.getItem(SEEN) === String(x.id)) return;
        } catch {}
        setA(x);
      });
    const t = window.setTimeout(load, 2500);
    const i = window.setInterval(load, 15 * 60_000);
    return () => {
      live = false;
      window.clearTimeout(t);
      window.clearInterval(i);
    };
  }, []);
  const close = () => {
    if (a)
      try {
        localStorage.setItem(SEEN, String(a.id));
      } catch {}
    setA(null);
  };
  return (
    <AnimatePresence>
      {a ? (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
          className="fixed inset-x-3 top-20 z-[70] mx-auto flex max-w-lg items-start gap-3 rounded-[22px] bg-[linear-gradient(160deg,#1d2aa6,#0e1550)] p-4 text-white shadow-[0_20px_50px_-20px_rgb(10_16_60/0.8)]"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15">
            <Megaphone className="size-[18px]" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">{a.title}</span>
            {a.body ? <span className="mt-0.5 block text-small font-semibold text-white/80">{a.body}</span> : null}
            <span className="mt-1 block text-caption font-semibold text-white/55">From the Wisdawn team</span>
          </span>
          <button type="button" onClick={close} aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-white/15">
            <X className="size-4" aria-hidden />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
