"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, Globe2 } from "lucide-react";
import { QrMark } from "@/components/account/wisdawn-pass";
import type { AvatarLook } from "@/components/art/avatar";

const GLYPHS = "abcdefghijklmnopqrstuvwxyz";

/**
 * The moment a learner receives their Wisdawn ID at the end of setup: the ID decodes letter by letter out of
 * scrambled characters inside rings of light, then their scan code (QR) rises in with their avatar in the middle.
 * Friends scan the code to find them. Reduced motion shows it all at once.
 */
export function IdReveal({ id, name, look, cloud, origin }: { id: string | null; name: string; look?: AvatarLook; cloud: boolean; origin: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!id) return;
    if (reduce) {
      const t0 = window.setTimeout(() => setShown(id), 0);
      return () => window.clearTimeout(t0);
    }
    let frame = 0;
    const total = id.length * 3 + 8;
    const t = window.setInterval(() => {
      frame++;
      const settled = Math.floor(frame / 3);
      setShown(
        id
          .split("")
          .map((ch, k) => (k < settled || ch === "." ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (frame >= total) {
        window.clearInterval(t);
        setShown(id);
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [id, reduce]);
  const link = useMemo(() => (id ? `${origin}/card?${new URLSearchParams({ n: name, h: id }).toString()}` : ""), [id, name, origin]);
  const dot = shown.indexOf(".");
  const copy = async () => {
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(120%_90%_at_50%_0%,#3a3fd6,#141a6e_55%,#070a33)] px-5 pb-6 pt-7 text-center text-white shadow-[0_30px_70px_-30px_rgb(10_12_60/0.9)]">
      {/* turning rays and rings of light behind the ID */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[38%] size-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 [background:repeating-conic-gradient(from_0deg,rgb(154_134_255/0.22)_0deg_5deg,transparent_5deg_15deg)] [mask-image:radial-gradient(circle,black_15%,transparent_60%)]"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
      {[0, 1, 2].map((k) => (
        <motion.span
          key={k}
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[30%] size-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={reduce ? { opacity: 0 } : { scale: [0.3, 2.2], opacity: [0.7, 0] }}
          transition={{ delay: k * 0.6, duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
      <p className="relative text-caption font-bold text-white/70">{id ? "Your Wisdawn ID" : "Reserving your Wisdawn ID…"}</p>
      <motion.p
        className="relative mt-1 min-h-[1.2em] break-all font-display text-[clamp(1.9rem,6vw,2.8rem)] font-[800] leading-tight tracking-[-0.01em] drop-shadow-[0_8px_30px_rgb(154_134_255/0.6)]"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 16 }}
        aria-live="polite"
        aria-label={id ?? undefined}
      >
        {id ? (
          dot > 0 ? (
            <>
              {shown.slice(0, dot)}
              <span className="text-[#b6c4ff]">{shown.slice(dot)}</span>
            </>
          ) : (
            shown
          )
        ) : (
          <span className="inline-block h-[1em] w-48 animate-pulse rounded-lg bg-white/15 align-middle" />
        )}
      </motion.p>
      <p className="relative mt-1 flex items-center justify-center gap-1.5 text-small font-semibold text-white/75">
        <Globe2 className="size-4" aria-hidden />
        {cloud ? "Reserved worldwide. Only you will ever have it." : "Made on this device. It becomes worldwide when you're online."}
      </p>
      {id ? (
        <motion.div className="relative mx-auto mt-5 grid w-fit justify-items-center gap-3" initial={{ y: 30, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : id.length * 0.12 + 0.4, type: "spring", stiffness: 140, damping: 16 }}>
          <div className="rounded-[22px] bg-white p-3 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)]">
            <QrMark text={link} name={name} look={look} className="size-40" />
          </div>
          <p className="max-w-[30ch] text-caption font-semibold text-white/75">Friends scan this code with Wisdawn to find you. It is on your account card too.</p>
          <button type="button" onClick={() => void copy()} className="inline-flex h-10 items-center gap-2 rounded-full bg-white/12 px-4 text-small font-bold ring-1 ring-white/25 hover:bg-white/20">
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? "Copied" : "Copy my ID"}
          </button>
        </motion.div>
      ) : null}
    </div>
  );
}
