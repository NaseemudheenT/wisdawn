"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy, KeyRound, Laptop, UserPlus } from "lucide-react";
import { LanyardPass } from "./lanyard-pass";
import { AddFromPass } from "./friends";
import type { PassData } from "./wisdawn-pass";
import { savePendingConnect } from "@/lib/pending-connect";
import { readLearner } from "@/lib/learner-store";
import { BrandLockup } from "@/components/art/brand";

const noop = () => () => {};
const hrefNow = () => window.location.href;

/** True on a phone (the same test as Wisdawn's phone notice). */
function onPhone() {
  try {
    return window.matchMedia("(pointer: coarse)").matches && Math.min(window.screen.width, window.screen.height) < 600;
  } catch {
    return false;
  }
}

/**
 * What a scanned account card opens, on any device: the person's card, and the way to connect with them.
 * Signed in here: add them. New here: create a Wisdawn or sign in, and Wisdawn offers to add them right after.
 * On a phone (Wisdawn runs on tablets and computers): the card, their ID to copy, and where to open it.
 */
export function ConnectCard() {
  const q = useSearchParams();
  const href = useSyncExternalStore(noop, hrefNow, () => "");
  const [ctx, setCtx] = useState<{ phone: boolean; member: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setCtx({ phone: onPhone(), member: Boolean(readLearner()?.profile) }), 0);
    return () => window.clearTimeout(t);
  }, []);

  const name = (q.get("n") ?? "").slice(0, 40) || "A Wisdawn learner";
  const first = name.split(" ")[0];
  const handle = q.get("h")?.toLowerCase().replace(/[^a-z0-9_.~-]/g, "").slice(0, 30) || "";
  const id = (q.get("id") ?? "").replace(/[^A-Z0-9]/gi, "").slice(0, 16);
  const data: PassData = {
    name,
    handle: handle || undefined,
    country: q.get("c")?.slice(0, 60) || undefined,
    since: (q.get("s") ?? "").slice(0, 30),
    serial: /^\d{10}$/.test(id) ? `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}` : id.replace(/\D/g, ""),
    link: href || "https://wisdawn-mu.vercel.app/connect",
    talkLink: `${href ? new URL(href).origin : "https://wisdawn-mu.vercel.app"}/friends?find=${encodeURIComponent(handle)}`,
  };
  const remember = () => handle && savePendingConnect(handle, first);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(handle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center gap-5 px-5 py-8 text-center">
      <BrandLockup size={34} />
      <div>
        <h1 className="font-display text-h2 font-[750]">{first} is on Wisdawn</h1>
        {handle ? <p className="mt-1 font-semibold text-fg-2">Wisdawn ID: <span className="font-bold text-fg">{handle}</span></p> : null}
      </div>
      <LanyardPass data={data} height="560px" cardWidth={240} />
      {!ctx ? null : ctx.phone ? (
        <div className="glass grid w-full gap-3 rounded-3xl p-5">
          <Laptop className="mx-auto size-8 text-ink" aria-hidden />
          <p className="font-bold">Wisdawn runs on tablets and computers</p>
          <p className="text-small font-semibold text-fg-2">
            Open Wisdawn there, sign in or create your account, then find {first} in Friends with this ID.
          </p>
          {handle ? (
            <button type="button" onClick={() => void copy()} className="mx-auto inline-flex h-11 items-center gap-2 rounded-full bg-subtle px-5 font-bold">
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copied ? "Copied" : `Copy ${handle}`}
            </button>
          ) : null}
        </div>
      ) : ctx.member ? (
        <div className="grid justify-items-center gap-3">
          {handle ? <AddFromPass handle={handle} name={first} /> : null}
          <Link href="/home" className="text-small font-bold text-ink underline-offset-4 hover:underline">
            Open Wisdawn
          </Link>
        </div>
      ) : (
        <div className="grid w-full gap-3 sm:grid-cols-2">
          <Link href="/setup" onClick={remember} className="flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#2a3be0,#151c7a)] px-5 py-4 font-bold text-white shadow-md">
            <UserPlus className="size-5" aria-hidden /> Create your Wisdawn
          </Link>
          <Link href="/login" onClick={remember} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-line bg-elevated px-5 py-4 font-bold">
            <KeyRound className="size-5" aria-hidden /> I already have a Wisdawn account
          </Link>
          <p className="text-small font-semibold text-fg-2 sm:col-span-2">Wisdawn will offer to connect you with {first} as soon as you&apos;re in.</p>
        </div>
      )}
    </main>
  );
}
