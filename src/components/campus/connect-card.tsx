"use client";

import { IdText } from "@/components/account/wisdawn-id-chip";
import { useEffect, useState } from "react";
import { Check, Copy, Share2, X } from "lucide-react";
import { acceptFriend, formatWisNumber, removeFriend, type Friend } from "@/lib/cloud";
import { useAccounts } from "@/lib/accounts";
import { PersonAvatar } from "@/components/art/avatar";
import { publicOrigin } from "@/lib/site";
import { useToast } from "@/components/ui/overlays";

/**
 * Wisdawn Connect: the easiest way to talk to someone. Share your Wisdawn ID (or card link); anyone who searches
 * it in WisTalk sees your profile and can send a connection request. Requests appear right here to accept or
 * decline, and accepted connections can message, call and meet straight away.
 */
export function ConnectCard({ friends, wisNumber, onChanged }: { friends: Friend[] | null; wisNumber?: number | null; onChanged: () => void }) {
  const { toast } = useToast();
  const { list, current } = useAccounts();
  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(t);
  }, []);
  const me = mounted ? list.find((a) => a.id === current) : undefined;
  const handle = me?.handle;
  const incoming = (friends ?? []).filter((f) => f.status === "pending" && f.incoming);
  const link = handle ? `${publicOrigin()}/wistalk?find=${encodeURIComponent(handle)}` : "";

  const copy = async () => {
    if (!handle) return;
    try {
      await navigator.clipboard.writeText(`${handle}`);
      toast({ title: "Wisdawn ID copied", body: `${handle}`, tone: "ok" });
    } catch {}
  };
  const share = async () => {
    if (!handle) return;
    const text = `Connect with me on Wisdawn: ${handle}`;
    try {
      if (navigator.share) await navigator.share({ title: "Wisdawn Connect", text, url: link });
      else {
        await navigator.clipboard.writeText(`${text} ${link}`);
        toast({ title: "Link copied", body: "Paste it to a friend.", tone: "ok" });
      }
    } catch {}
  };
  const act = async (id: string, yes: boolean, name: string) => {
    setBusy(id);
    try {
      if (yes) await acceptFriend(id);
      else await removeFriend(id);
      toast({ title: yes ? `You're connected with ${name}` : "Request declined", tone: yes ? "ok" : "info" });
      onChanged();
    } catch (e) {
      toast({ title: "That didn't work", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="talk-profile relative overflow-hidden rounded-[24px] p-4 text-white" aria-label="Wisdawn Connect">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-caption font-bold text-white/70">Wisdawn Connect</p>
          <p className="truncate font-display text-h3 font-[700]">{handle ? <IdText id={handle} /> : "Your Wisdawn ID"}</p>
          {wisNumber ? <p className="text-caption font-semibold text-white/70 tabular">{formatWisNumber(wisNumber)}</p> : <p className="text-caption font-semibold text-white/70">Share it so friends can find you</p>}
        </div>
        <button type="button" onClick={() => void copy()} disabled={!handle} aria-label="Copy your Wisdawn ID" className="grid size-10 place-items-center rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-50">
          <Copy className="size-[18px]" aria-hidden />
        </button>
        <button type="button" onClick={() => void share()} disabled={!handle} aria-label="Share your Wisdawn ID" className="grid size-10 place-items-center rounded-full bg-white text-[#121a5c] disabled:opacity-50">
          <Share2 className="size-[18px]" aria-hidden />
        </button>
      </div>
      {incoming.length ? (
        <ul className="mt-3 grid gap-2" aria-label="Connection requests">
          {incoming.map((f) => {
            const name = f.display_name ?? `${f.handle}`;
            return (
              <li key={f.id} className="flex items-center gap-3 rounded-2xl bg-white/12 p-2.5">
                <PersonAvatar name={name} look={f.look as never} size={38} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-small font-bold">{name}</span>
                  <span className="block truncate text-caption font-semibold text-white/70">wants to connect · {f.handle}</span>
                </span>
                <button type="button" disabled={busy === f.id} onClick={() => void act(f.id, false, name)} aria-label={`Decline ${name}`} className="grid size-9 place-items-center rounded-full bg-white/15 hover:bg-white/25">
                  <X className="size-4" aria-hidden />
                </button>
                <button type="button" disabled={busy === f.id} onClick={() => void act(f.id, true, name)} aria-label={`Accept ${name}`} className="grid size-9 place-items-center rounded-full bg-white text-[#121a5c]">
                  <Check className="size-4" strokeWidth={3} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
