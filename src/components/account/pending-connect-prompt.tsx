"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { AddFromPass } from "./friends";
import { clearPendingConnect, readPendingConnect, type PendingConnect } from "@/lib/pending-connect";
import { currentAccountId, ensureAccounts } from "@/lib/accounts";

/**
 * After someone scanned a Wisdawn account card on a device that wasn't signed in, and has now signed in or
 * finished setup: "Connect with {name}?" with the button to add them. Shown once; closing it forgets the card.
 */
export function PendingConnectPrompt() {
  const [p, setP] = useState<PendingConnect | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => {
      const pending = readPendingConnect();
      if (!pending) return;
      const mine = ensureAccounts().find((a) => a.id === currentAccountId())?.handle?.toLowerCase();
      if (mine && mine === pending.handle) {
        clearPendingConnect();
        return;
      }
      setP(pending);
    }, 1200);
    return () => window.clearTimeout(t);
  }, []);
  const close = () => {
    clearPendingConnect();
    setP(null);
  };
  return (
    <AnimatePresence>
      {p ? (
        <motion.div role="dialog" aria-label={`Connect with ${p.name}`} className="glass fixed bottom-6 left-1/2 z-[120] grid w-[min(92vw,420px)] -translate-x-1/2 gap-3 rounded-3xl p-5 shadow-2xl" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
          <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 grid size-8 place-items-center rounded-full hover:bg-subtle">
            <X className="size-4" aria-hidden />
          </button>
          <p className="pr-8 font-display text-h3 font-[700]">Connect with {p.name}?</p>
          <p className="-mt-2 text-small font-semibold text-fg-2">You scanned {p.name}&apos;s Wisdawn card ({p.handle}).</p>
          <AddFromPass handle={p.handle} name={p.name} />
          <button type="button" onClick={close} className="text-small font-bold text-fg-2 hover:text-fg">
            Not now
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
