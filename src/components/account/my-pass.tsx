"use client";

import { publicOrigin } from "@/lib/site";
import { RotateCcw, Share2, Users } from "lucide-react";
import { ShareSheet } from "@/components/ui/share-sheet";
import { useEffect, useState, useSyncExternalStore } from "react";
import { myWisNumber, useCloud } from "@/lib/cloud";
import { Dialog } from "@/components/ui/overlays";
import { useAccounts } from "@/lib/accounts";
import { useLearner } from "@/lib/learner-store";
import { FriendsPanel } from "./friends";
import { passFor } from "./wisdawn-pass";
import { LanyardPass } from "./lanyard-pass";
import { wisdawnScore } from "@/lib/score";

const noop = () => () => {};
const originNow = () => publicOrigin();

/** Just the learner's Wisdawn account card on its lanyard (the end of setup shows it). */
export function AccountCardOnly({ height = "520px", cardWidth = 210 }: { height?: string; cardWidth?: number }) {
  const s = useLearner();
  const number = useWisNumber();
  const { list, current } = useAccounts();
  const origin = useSyncExternalStore(noop, originNow, () => "https://wisdawn.app");
  if (!s?.profile) return <div className="aspect-[0.7] w-[210px] animate-pulse rounded-[22px] bg-white/10" aria-busy="true" />;
  const acct = list.find((a) => a.id === current);
  const data = { ...passFor(s, { handle: acct?.handle, accountId: current || s.profile.name, origin, number }), score: wisdawnScore(s).total };
  return <LanyardPass data={data} height={height} cardWidth={cardWidth} />;
}

/** The signed-in learner's own Wisdawn account card: share it, or find friends. Tap the card to turn it over. */
/** The account's Wisdawn number from the cloud, once it has one. */
function useWisNumber() {
  const c = useCloud();
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    if (!c.id) return;
    let alive = true;
    void myWisNumber().then((v) => alive && setN(v));
    return () => {
      alive = false;
    };
  }, [c.id]);
  return c.id ? n : null;
}

export function MyPass() {
  const s = useLearner();
  const number = useWisNumber();
  const { list, current } = useAccounts();
  const origin = useSyncExternalStore(noop, originNow, () => "https://wisdawn.app");
  const [shared, setShared] = useState(false);
  const [friends, setFriends] = useState(false);
  if (!s?.profile) return <div className="aspect-[1.586] w-full animate-pulse rounded-[22px] bg-subtle" aria-busy="true" />;
  const acct = list.find((a) => a.id === current);
  const data = { ...passFor(s, { handle: acct?.handle, accountId: current || s.profile.name, origin, number }), score: wisdawnScore(s).total };
  const share = () => setShared(true);
  return (
    <section aria-label="Your Wisdawn account card" className="flex flex-col items-center gap-3">
      <LanyardPass data={data} height="560px" cardWidth={220} />
      <div className="grid w-full max-w-[420px] grid-cols-2 gap-2">
        <button type="button" onClick={share} className="liquid-btn liquid-clear inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-small font-bold">
          <Share2 className="size-4" aria-hidden />
          Share
        </button>
        <button type="button" onClick={() => setFriends(true)} className="liquid-btn liquid-brand inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-small font-bold text-white">
          <Users className="size-4" aria-hidden /> Find friends
        </button>
      </div>
      <p className="flex items-center gap-1.5 text-caption font-semibold text-fg-3">
        <RotateCcw className="size-3.5" aria-hidden /> Tap the card to turn it over; drag it to swing
      </p>
      <ShareSheet
        open={shared}
        onClose={() => setShared(false)}
        item={{ title: `${data.name} is on Wisdawn`, big: data.handle ? `@${data.handle}` : data.name, line: `Wisdawn number ${data.serial}. Scan my account card or open the link to add me.`, text: `Add me on Wisdawn: @${data.handle ?? ""}`, url: data.link, file: "wisdawn-account.png" }}
      />
      <Dialog open={friends} onClose={() => setFriends(false)} title="Friends" description="Find people by their Wisdawn ID name or number, and learn together.">
        <FriendsPanel />
      </Dialog>
    </section>
  );
}
