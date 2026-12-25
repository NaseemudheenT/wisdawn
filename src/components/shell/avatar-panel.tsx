"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { IdCard, MessageCircle, Palette, Settings, UserRound, X } from "lucide-react";
import { PersonAvatar } from "@/components/art/avatar";
import { useLearner } from "@/lib/learner-store";
import { useAccounts } from "@/lib/accounts";

const TAP_WINDOW = 320;

/**
 * The avatar in the top-right corner. One tap opens a floating account panel in the centre of the screen; three
 * quick taps go straight to the avatar studio. Taps are counted for a moment before acting, so a triple tap never
 * opens the panel first. Keyboard and screen readers get the panel on Enter, with "Edit avatar" inside it.
 */
export function AvatarButton() {
  const s = useLearner();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const taps = useRef(0);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  if (!s?.profile) return <span className="block size-9 rounded-full bg-subtle" />;
  const tap = () => {
    taps.current += 1;
    window.clearTimeout(timer.current);
    if (taps.current >= 3) {
      taps.current = 0;
      setOpen(false);
      router.push("/avatar");
      return;
    }
    timer.current = window.setTimeout(() => {
      taps.current = 0;
      setOpen(true);
    }, TAP_WINDOW);
  };
  return (
    <>
      <button
        type="button"
        onClick={tap}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="rounded-full transition-transform active:scale-95"
        aria-label="Your account (tap three times to edit your avatar)"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <PersonAvatar look={s.profile.look} name={s.profile.name} size={36} ring />
      </button>
      <AccountPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function AccountPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useLearner();
  const { list, current } = useAccounts();
  const reduce = useReducedMotion();
  const me = list.find((a) => a.id === current);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);
  const p = s?.profile;
  const actions = [
    { href: "/avatar", icon: Palette, label: "Edit avatar" },
    { href: "/profile", icon: UserRound, label: "Profile" },
    { href: "/card", icon: IdCard, label: "Account card" },
    { href: "/wistalk", icon: MessageCircle, label: "WisTalk" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];
  return (
    <AnimatePresence>
      {open && p ? (
        <>
          <motion.button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="fixed inset-0 z-[80] cursor-default bg-[rgb(8_12_40/0.35)] backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Your account"
            className="fixed left-1/2 top-[18vh] z-[81] w-[min(92vw,400px)] -translate-x-1/2 overflow-hidden rounded-[34px] bg-[linear-gradient(165deg,#1d2aa6,#0d1450_75%)] p-5 text-white shadow-[0_40px_90px_-30px_rgb(5_8_40/0.85)]"
            style={{ transformOrigin: "85% -20%" }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, y: -120, borderRadius: 999 }}
            animate={{ opacity: 1, scale: 1, y: 0, borderRadius: 34 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.5, y: -100 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          >
            <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[radial-gradient(circle,rgb(140_160_255/0.45),transparent_70%)]" aria-hidden />
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/12 hover:bg-white/22">
              <X className="size-4" aria-hidden />
            </button>
            <motion.div className="relative flex items-center gap-4" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
              <div className="rounded-full p-1 ring-2 ring-white/40">
                <PersonAvatar look={p.look} name={p.name} size={84} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-h2 font-[700] leading-tight">{p.name}</p>
                {me?.handle ? <p className="truncate text-small font-bold text-white/80">@{me.handle}</p> : null}
                <p className="mt-1 text-caption font-semibold text-white/65">
                  {s?.xp ?? 0} XP · {s?.streak ?? 0}-day streak
                </p>
              </div>
            </motion.div>
            <motion.div className="relative mt-5 grid grid-cols-5 gap-2" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}>
              {actions.map((a) => (
                <Link key={a.href} href={a.href} onClick={onClose} className="grid justify-items-center gap-1.5 rounded-2xl bg-white/10 py-3 text-[11px] font-bold hover:bg-white/18">
                  <a.icon className="size-5" aria-hidden />
                  <span className="text-center leading-tight">{a.label}</span>
                </Link>
              ))}
            </motion.div>
            <p className="relative mt-4 text-center text-caption font-semibold text-white/55">Tip: tap your avatar three times to open the avatar studio.</p>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
