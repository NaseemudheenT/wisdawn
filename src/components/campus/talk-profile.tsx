"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { createPortal } from "react-dom";
import { IdText } from "@/components/account/wisdawn-id-chip";
import { Check, ChevronRight, Clock, Copy, MessageCircle, Phone, UserPlus, Video, Presentation, X } from "lucide-react";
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

/** True when WisTalk should also look for people on Wisdawn: an ID, a number, or a name of two letters or more. */
export const searchesPeople = (q: string) => looksLikeWisdawnId(q) || q.trim().replace(/^@/, "").length >= 2;

/** People on Wisdawn with that exact ID or number, or (teens and adults) that name; the server checks who may be found. */
export function usePeopleSearch(q: string, on: boolean) {
  const [found, setFound] = useState<Person[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!on || !searchesPeople(q)) {
      const t = window.setTimeout(() => setFound(null), 0);
      return () => window.clearTimeout(t);
    }
    const digits = q.replace(/\s/g, "");
    const isNumber = NUMBER.test(digits);
    const id = q.trim().replace(/^@/, "").toLowerCase();
    let live = true;
    const t = window.setTimeout(() => {
      findPeople(isNumber ? digits : id)
        .then((r) => live && (setFound(looksLikeWisdawnId(q) ? r.filter((p) => (isNumber ? String(p.wis_number) === digits : p.handle === id)) : r), setErr("")))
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
  const name = person.display_name ?? `${person.handle}`;
  const accepted = friend?.status === "accepted";

  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="talk-profile relative overflow-hidden rounded-[26px] p-5 text-white">
      <div className="relative flex items-center gap-4">
        <div className="rounded-full p-1 ring-2 ring-white/40">
          <PersonAvatar name={name} look={person.look as never} size={72} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-h3 font-[700]">{name}</p>
          <p className="truncate text-small font-bold text-white/80">{person.handle}</p>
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
      <TalkActions me={me} person={person} friend={friend} onMessage={onMessage} onChanged={onChanged} className="relative mt-4" />
    </motion.div>
  );
}

/** What you can do with a person: add or accept a friend, or (once friends) message, call, video call and meet. */
export function TalkActions({ me, person, friend, onMessage, onChanged, className }: { me: string; person: Person; friend?: Friend; onMessage: () => void; onChanged?: () => void; className?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const name = person.display_name ?? `${person.handle}`;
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
  <div className={cn("grid grid-cols-4 gap-2", className)}>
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

/** A person in search results: tap to open their full profile before adding them. */
export function PersonRow({ person, friend, onOpen }: { person: Person; friend?: Friend; onOpen: () => void }) {
  const name = person.display_name ?? person.handle;
  const status = friend?.status === "accepted" ? "Friends" : friend?.status === "pending" ? (friend.incoming ? "Wants to be friends" : "Request sent") : null;
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 rounded-2xl bg-subtle/70 p-3 text-left transition-colors hover:bg-subtle" aria-label={`Open ${name}'s profile`}>
      <motion.span layoutId={`talk-avatar-${person.id}`} className="shrink-0 rounded-full">
        <PersonAvatar name={name} look={person.look as never} size={48} />
      </motion.span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{name}</span>
        <span className="block truncate text-caption font-semibold text-fg-3">{person.handle}</span>
      </span>
      {status ? <span className="shrink-0 rounded-full bg-[#1f2fa8]/10 px-2.5 py-1 text-caption font-bold text-[#1f2fa8] dark:bg-white/10 dark:text-white">{status}</span> : null}
      <ChevronRight className="size-5 shrink-0 text-fg-3" aria-hidden />
    </button>
  );
}

/**
 * A person's full profile, opened from search before adding them, in the style of a contact card: the avatar
 * grows out of the row into a large header, the sheet springs up, and their details sit in one grouped list. The
 * actions underneath follow the friendship: Add friend, Accept, Request sent, or Message, Voice, Video and Meet.
 */
export function ProfileSheet({ me, person, friend, onClose, onMessage, onChanged }: { me: string; person: Person | null; friend?: Friend; onClose: () => void; onMessage: () => void; onChanged?: () => void }) {
  const [copied, setCopied] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!person) return;
    // Escape closes the card first, before anything else on the page reacts to it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    const t = window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.clearTimeout(t);
    };
  }, [person, onClose]);
  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1400);
    } catch {}
  };
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {person ? (
        <motion.div key="talk-profile-sheet" className="fixed inset-0 z-[80] grid place-items-end sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          <button type="button" aria-label="Close profile" onClick={onClose} className="absolute inset-0 bg-[#070920]/55 backdrop-blur-md" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${person.display_name ?? person.handle}'s profile`}
            className="relative w-full max-w-md overflow-hidden rounded-t-[32px] bg-[var(--elevated)] shadow-[0_40px_90px_-30px_rgb(10_8_40/0.8)] ring-1 ring-black/5 sm:rounded-[32px] dark:ring-white/10"
            initial={{ y: 60, scale: 0.94, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 40, scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
          >
            <div className="talk-profile relative flex flex-col items-center px-6 pb-5 pt-8 text-center text-white">
              <button ref={closeRef} type="button" onClick={onClose} className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Close">
                <X className="size-4" aria-hidden />
              </button>
              <motion.div layoutId={`talk-avatar-${person.id}`} className="rounded-full p-1.5 ring-2 ring-white/50" transition={{ type: "spring", stiffness: 300, damping: 28 }}>
                <PersonAvatar name={person.display_name ?? person.handle} look={person.look as never} size={112} />
              </motion.div>
              <motion.p className="mt-3 font-display text-[1.7rem] font-[800] leading-tight" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
                {person.display_name ?? person.handle}
              </motion.p>
              <motion.p className="font-display text-[1.05rem] font-[700]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
                <IdText id={person.handle} wordsClass="text-white/75" />
              </motion.p>
              <motion.div className="w-full" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
                <TalkActions me={me} person={person} friend={friend} onMessage={onMessage} onChanged={onChanged} className="mt-5" />
              </motion.div>
            </div>
            <motion.dl className="m-4 divide-y divide-line overflow-hidden rounded-2xl bg-subtle/70" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <SheetRow label="Wisdawn ID" value={person.handle} onCopy={() => void copy("id", person.handle)} copied={copied === "id"} />
              {person.wis_number ? <SheetRow label="Wisdawn number" value={formatWisNumber(person.wis_number)} onCopy={() => void copy("num", String(person.wis_number))} copied={copied === "num"} /> : null}
              <SheetRow label="Level" value={person.level || "Not shared"} />
              <SheetRow label="Country" value={person.country || "Not shared"} />
            </motion.dl>
            <p className="px-6 pb-6 text-center text-caption font-semibold text-fg-3">Chats open once you are both friends. Messages are locked end to end, and young learners only meet young learners.</p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

function SheetRow({ label, value, onCopy, copied }: { label: string; value: string; onCopy?: () => void; copied?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <dt className="text-small font-semibold text-fg-3">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1.5 text-small font-bold">
        <span className="truncate">{value}</span>
        {onCopy ? (
          <button type="button" onClick={onCopy} className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10" aria-label={copied ? `${label} copied` : `Copy ${label}`}>
            {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          </button>
        ) : null}
      </dd>
    </div>
  );
}
