"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Check, Clock, MessageCircle, Phone, UserPlus, Video, Presentation } from "lucide-react";
import { PersonAvatar } from "@/components/art/avatar";
import { acceptFriend, addFriend, findPeople, formatWisNumber, type Friend, type Person } from "@/lib/cloud";
import { dmRoom, inviteToMeeting, send } from "@/lib/chat";
import { newRoomCode } from "@/lib/live-room";
import { useToast } from "@/components/ui/overlays";
import { Glyph } from "@/components/ui/glyph";
import { cn } from "@/lib/cn";

const ID = /^@?[a-z]{2,12}\.[a-z]{6,24}$/i;
const NUMBER = /^\d{10}$/;

/** True when what was typed is a Wisdawn ID or a Wisdawn number (so WisTalk searches everyone, not just chats). */
export const looksLikeWisdawnId = (q: string) => ID.test(q.trim()) || NUMBER.test(q.replace(/\s/g, ""));

/** Everyone on Wisdawn with that exact ID or number (real accounts only; the database checks who may be found). */
export function usePeopleSearch(q: string, on: boolean) {
  const [found, setFound] = useState<Person[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!on || !looksLikeWisdawnId(q)) {
      const t = window.setTimeout(() => setFound(null), 0);
      return () => window.clearTimeout(t);
    }
    const digits = q.replace(/\s/g, "");
    const isNumber = NUMBER.test(digits);
    const id = q.trim().replace(/^@/, "").toLowerCase();
    let live = true;
    const t = window.setTimeout(() => {
      findPeople(isNumber ? digits : id)
        .then((r) => live && (setFound(r.filter((p) => (isNumber ? String(p.wis_number) === digits : p.handle === id))), setErr("")))
        .catch((e: Error) => live && setErr(e.message));
    }, 300);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [q, on]);
  return { found, err };
}

/**
 * A person's WisTalk profile: their avatar, name, Wisdawn ID and number, level and country, and everything you can
 * do with them in one row: message, voice call, video call and meet. People who aren't friends yet get "Add friend"
 * (chats open once they accept: real people only, and young learners only with young learners).
 */
export function TalkProfile({ me, person, friend, onMessage, onChanged }: { me: string; person: Person; friend?: Friend; onMessage: () => void; onChanged?: () => void }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const name = person.display_name ?? `@${person.handle}`;
  const isMe = person.id === me;
  const accepted = friend?.status === "accepted";
  const pendingOut = friend?.status === "pending" && !friend.incoming;
  const pendingIn = friend?.status === "pending" && friend.incoming;

  const act = async (fn: () => Promise<unknown>, done?: string) => {
    setBusy(true);
    try {
      await fn();
      if (done) toast({ title: done, tone: "ok" });
      onChanged?.();
    } catch (e) {
      toast({ title: "That didn't work", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    } finally {
      setBusy(false);
    }
  };
  const call = (video: boolean) =>
    act(async () => {
      const room = newRoomCode();
      await send(dmRoom(me, person.id), video ? "Video call" : "Voice call", "call", { room, video });
      router.push(`/live?room=${room}&host=1&name=${encodeURIComponent(`${video ? "Video" : "Voice"} call with ${name}`)}`);
    });
  const meet = () =>
    act(async () => {
      const room = newRoomCode();
      const title = `Meeting with ${name}`;
      await inviteToMeeting([person.id], room, title);
      router.push(`/live?room=${room}&host=1&name=${encodeURIComponent(title)}`);
    });

  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="talk-profile relative overflow-hidden rounded-[26px] p-5 text-white">
      <div className="relative flex items-center gap-4">
        <div className="rounded-full p-1 ring-2 ring-white/40">
          <PersonAvatar name={name} look={person.look as never} size={72} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-h3 font-[700]">{name}</p>
          <p className="truncate text-small font-bold text-white/80">@{person.handle}</p>
          <p className="mt-0.5 flex flex-wrap gap-x-3 text-caption font-semibold text-white/70">
            {person.wis_number ? <span className="tabular">{formatWisNumber(person.wis_number)}</span> : null}
            {person.level ? <span>{person.level}</span> : null}
            {person.country ? <span>{person.country}</span> : null}
          </p>
        </div>
        {accepted ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-caption font-bold">
            <Glyph e="🤝" size={13} /> Friends
          </span>
        ) : null}
      </div>
      <div className="relative mt-4 grid grid-cols-4 gap-2">
        {isMe ? (
          <p className="col-span-4 rounded-2xl bg-white/12 p-3 text-center text-small font-bold">This is you. Share your card so friends can find you.</p>
        ) : accepted ? (
          <>
            <Action icon={MessageCircle} label="Message" onClick={onMessage} disabled={busy} />
            <Action icon={Phone} label="Voice" onClick={() => void call(false)} disabled={busy} />
            <Action icon={Video} label="Video" onClick={() => void call(true)} disabled={busy} />
            <Action icon={Presentation} label="Meet" onClick={() => void meet()} disabled={busy} />
          </>
        ) : pendingIn ? (
          <button type="button" disabled={busy} onClick={() => void act(() => acceptFriend(person.id), `You and ${name} are friends`)} className="col-span-4 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white font-bold text-[#121a5c]">
            <Check className="size-5" aria-hidden /> Accept friend request
          </button>
        ) : pendingOut ? (
          <p className="col-span-4 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white/12 font-bold">
            <Clock className="size-5" aria-hidden /> Request sent. Chats open when {name.split(" ")[0]} accepts.
          </p>
        ) : (
          <button type="button" disabled={busy} onClick={() => void act(() => addFriend(person.id), `Friend request sent to ${name}`)} className="col-span-4 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white font-bold text-[#121a5c]">
            <UserPlus className="size-5" aria-hidden /> Add friend
          </button>
        )}
      </div>
    </motion.div>
  );
}

function Action({ icon: Icon, label, onClick, disabled }: { icon: typeof Phone; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cn("grid justify-items-center gap-1 rounded-2xl bg-white/14 py-2.5 text-caption font-bold transition-colors hover:bg-white/24 disabled:opacity-60")}>
      <span className="grid size-10 place-items-center rounded-full bg-white text-[#121a5c]">
        <Icon className="size-[18px]" aria-hidden />
      </span>
      {label}
    </button>
  );
}
