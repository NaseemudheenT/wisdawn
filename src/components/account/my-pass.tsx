"use client";

import { Check, RotateCcw, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { useAccounts } from "@/lib/accounts";
import { useLearner } from "@/lib/learner-store";
import { course, estimatedLevel, isDone, liveStreak } from "@/lib/progress";
import { passFor, WisdawnPass } from "./wisdawn-pass";

const noop = () => () => {};
const originNow = () => window.location.origin;

/** The signed-in learner's own Wisdawn Pass, with share. Tap the card to turn it over. */
export function MyPass() {
  const s = useLearner();
  const { list, current } = useAccounts();
  const origin = useSyncExternalStore(noop, originNow, () => "https://wisdawn.app");
  const [shared, setShared] = useState(false);
  if (!s?.profile) return <div className="aspect-[1.586] w-full animate-pulse rounded-[22px] bg-subtle" aria-busy="true" />;
  const acct = list.find((a) => a.id === current);
  const { working } = estimatedLevel(s);
  const data = passFor(s, {
    handle: acct?.handle,
    accountId: current || s.profile.name,
    levelCode: working.code,
    levelName: working.name,
    streak: liveStreak(s),
    lessons: course.filter((l) => isDone(s, l)).length,
    origin,
  });
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `${data.name}'s Wisdawn Pass`, url: data.link });
      else await navigator.clipboard.writeText(data.link);
      setShared(true);
      window.setTimeout(() => setShared(false), 2200);
    } catch {
      /* The learner closed the share sheet. */
    }
  };
  return (
    <section aria-label="Your Wisdawn Pass" className="flex flex-col items-center gap-3">
      <WisdawnPass data={data} />
      <div className="flex w-full max-w-[420px] items-center justify-between gap-2 px-1">
        <p className="flex items-center gap-1.5 text-caption font-semibold text-fg-3">
          <RotateCcw className="size-3.5" aria-hidden /> Tap the pass to turn it over
        </p>
        <button type="button" onClick={share} className="liquid-btn liquid-clear inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-small font-bold">
          {shared ? <Check className="size-4" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
          {shared ? "Link ready" : "Share pass"}
        </button>
      </div>
    </section>
  );
}
