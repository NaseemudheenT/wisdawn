"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { type PassData } from "./wisdawn-pass";
import { LanyardPass } from "./lanyard-pass";
import { AddFromPass } from "./friends";
import { MeetIntro } from "./meet-intro";
import { MyPass } from "./my-pass";

/** A Wisdawn account card someone shared (from its QR code or link), or your own card when there is no link. */
const noop = () => () => {};
const hrefNow = () => window.location.href;

export function SharedPass() {
  const q = useSearchParams();
  const href = useSyncExternalStore(noop, hrefNow, () => "");
  const name = (q.get("n") ?? "").slice(0, 40);
  const router = useRouter();
  // Card links now open the public connect page (it works on every device and for new visitors).
  useEffect(() => {
    if (name) router.replace(`/connect${window.location.search}`);
  }, [name, router]);
  // Without a shared link, this is your own Wisdawn account card (everyone gets one in setup).
  if (!name) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-4 text-center">
        <div>
          <h1 className="font-display text-h2 font-[700]">Your Wisdawn account</h1>
          <p className="mt-1 text-small font-semibold text-fg-2">Your Wisdawn ID and number are yours alone. Friends scan the back of the card to connect.</p>
        </div>
        <MyPass />
      </div>
    );
  }
  const id = (q.get("id") ?? "").replace(/[^A-Z0-9]/gi, "").slice(0, 16);
  const handle = q.get("h")?.replace(/[^a-z0-9_.~-]/gi, "").slice(0, 30) || undefined;
  const data: PassData = {
    name,
    handle,
    country: q.get("c")?.slice(0, 60) || undefined,
    since: (q.get("s") ?? "").slice(0, 30),
    serial: /^\d{10}$/.test(id) ? `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}` : id.replace(/\D/g, ""),
    link: href || "https://wisdawn-mu.vercel.app/card",
    talkLink: `${href ? new URL(href).origin : "https://wisdawn-mu.vercel.app"}/friends?find=${encodeURIComponent(handle ?? id)}`,
  };
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 py-6 text-center">
      <MeetIntro who={handle ?? id ?? name} name={name} handle={handle} />
      <LanyardPass data={data} height="620px" cardWidth={250} />
      <p className="text-fg-2">{name} learns with Wisdawn. Tap the card to turn it over.</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {handle ? <AddFromPass handle={handle} name={name.split(" ")[0]} /> : null}
        <Link href="/home" className="liquid-btn liquid-tint inline-flex h-11 items-center rounded-full px-5 font-bold">
          Start learning too
        </Link>
      </div>
    </div>
  );
}
