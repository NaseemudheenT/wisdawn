"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Check, Copy, Globe2, ShieldCheck } from "lucide-react";
import { QrMark } from "@/components/account/wisdawn-pass";
import { Emblem } from "@/components/art/brand";
import { PersonAvatar, type AvatarLook } from "@/components/art/avatar";

const GLYPHS = "abcdefghijklmnopqrstuvwxyz";

/**
 * The moment a learner receives their Wisdawn account at the end of setup: their account card. The ID decodes
 * letter by letter, the card tilts with the pointer and a band of light moves across it like foil, and the scan
 * code friends use to find them sits on the card with their avatar. Reduced motion shows the card still.
 */
export function IdReveal({ id, name, look, cloud, origin }: { id: string | null; name: string; look?: AvatarLook; cloud: boolean; origin: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState("");
  const [copied, setCopied] = useState(false);
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setYear(new Date().getFullYear()), 0);
    return () => window.clearTimeout(t);
  }, []);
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

  // tilt and foil light follow the pointer
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-9, 9]), { stiffness: 160, damping: 18 });
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const foil = useMotionTemplate`radial-gradient(60% 80% at ${gx} ${gy}, rgb(255 255 255 / 0.28), transparent 60%)`;
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const link = useMemo(() => (id ? `${origin}/connect?${new URLSearchParams({ n: name, h: id }).toString()}` : ""), [id, name, origin]);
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
    <div className="grid justify-items-center gap-3" style={{ perspective: 1100 }}>
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        initial={reduce ? false : { y: 40, opacity: 0, rotateX: 24, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, rotateX: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 110, damping: 16 }}
        className="relative w-full max-w-[560px] overflow-hidden rounded-[30px] p-5 text-white shadow-[0_40px_80px_-34px_rgb(8_10_50/0.95),inset_0_1px_0_rgb(255_255_255/0.25)] sm:p-6"
        aria-label={id ? `Your Wisdawn account card: ${name}, ${id}` : "Your Wisdawn account card"}
      >
        {/* deep sky with a slow aurora */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_120%_at_0%_0%,#3b44e0_0%,#1a1f86_42%,#0a0d3f_80%)]" />
        <motion.div
          aria-hidden
          className="absolute -inset-1/2 opacity-60 mix-blend-screen [background:conic-gradient(from_200deg_at_50%_50%,transparent_0deg,#62e0ff55_60deg,transparent_120deg,#9a86ff55_200deg,transparent_260deg,#ffd36b44_320deg,transparent_360deg)] blur-2xl"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        />
        {/* fine lines like a security print */}
        <div aria-hidden className="absolute inset-0 opacity-[0.12] [background:repeating-radial-gradient(circle_at_85%_120%,transparent_0_10px,white_10px_11px)]" />
        {/* the band of light that follows the pointer */}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: reduce ? undefined : foil }} />
        {!reduce ? (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-18deg] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.35),transparent)]"
            initial={{ x: "-120%" }}
            animate={{ x: "520%" }}
            transition={{ delay: 1.2, duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 5 }}
          />
        ) : null}

        <div className="relative grid gap-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-display text-[1.15rem] font-[800] tracking-[-0.01em]">
              <Emblem size={30} glow={false} /> Wisdawn
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-caption font-bold ring-1 ring-white/20">
              <ShieldCheck className="size-3.5" aria-hidden /> {year ? `Member since ${year}` : "Member"}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <span className="rounded-full p-[3px] [background:conic-gradient(#ffd36b,#ff9f5a,#9a86ff,#62e0ff,#6ff3c4,#ffd36b)]">
                  <span className="block rounded-full bg-[#0f1460] p-0.5">
                    <PersonAvatar name={name || "You"} look={look as never} size={56} />
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-[1.35rem] font-[750] leading-tight">{name || "You"}</span>
                  <span className="block text-caption font-semibold text-white/70">{id ? "Your Wisdawn ID" : "Reserving your Wisdawn ID…"}</span>
                </span>
              </div>
              <p className="mt-4 min-h-[1.2em] break-all font-display text-[clamp(1.7rem,5.4vw,2.5rem)] font-[800] leading-tight tracking-[-0.01em] drop-shadow-[0_8px_30px_rgb(154_134_255/0.65)]" aria-live="polite" aria-label={id ?? undefined}>
                {id ? (
                  dot > 0 ? (
                    <>
                      {shown.slice(0, dot)}
                      <span className="bg-[linear-gradient(90deg,#b6c4ff,#62e0ff)] bg-clip-text text-transparent">{shown.slice(dot)}</span>
                    </>
                  ) : (
                    shown
                  )
                ) : (
                  <span className="inline-block h-[1em] w-48 animate-pulse rounded-lg bg-white/15 align-middle" />
                )}
              </p>
            </div>
            {id ? (
              <motion.div className="shrink-0 rounded-[20px] bg-white p-2 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.7)]" initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ delay: reduce ? 0 : id.length * 0.12 + 0.3, type: "spring", stiffness: 160, damping: 14 }}>
                <QrMark text={link} name={name} look={look} className="size-28 sm:size-32" />
              </motion.div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-small font-semibold text-white/80">
              <Globe2 className="size-4" aria-hidden />
              {cloud ? "Reserved worldwide. Only you will ever have it." : "Made on this device. It becomes worldwide when you're online."}
            </span>
            {id ? (
              <button type="button" onClick={() => void copy()} className="inline-flex h-9 items-center gap-2 rounded-full bg-white/14 px-3.5 text-small font-bold ring-1 ring-white/25 hover:bg-white/22">
                {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                {copied ? "Copied" : "Copy my ID"}
              </button>
            ) : null}
          </div>
        </div>
      </motion.div>
      {id ? <p className="max-w-[44ch] text-center text-caption font-semibold text-fg-2">Friends scan the code on your card with Wisdawn to find you. It is saved on your account card too.</p> : null}
    </div>
  );
}
