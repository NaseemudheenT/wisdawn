"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Search, UserPlus, X } from "lucide-react";
import { PersonAvatar, type AvatarLook } from "@/components/art/avatar";
import { addFriend, findPeople, formatWisNumber, myFriends, useCloud, type Friend, type Person } from "@/lib/cloud";
import { cn } from "@/lib/cn";

/**
 * Pick people for a WisMeeting: your friends at the top, and search anyone by their exact Wisdawn ID name
 * (@amira.boldmeadow) or Wisdawn number (123 456 7890). Only accepted friends can be invited (the database
 * allows calls and messages only between friends, and young learners only with other young learners), so a
 * person found by search gets "Add friend" first.
 */
export function InvitePeople({ picked, onPick }: { picked: Person[]; onPick: (p: Person[]) => void }) {
  const c = useCloud();
  const [friends, setFriends] = useState<Friend[] | null>(null);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<Person[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!c.id) return;
    let live = true;
    myFriends()
      .then((f) => live && setFriends(f))
      .catch(() => live && setFriends([]));
    return () => {
      live = false;
    };
  }, [c.id]);

  const accepted = useMemo(() => (friends ?? []).filter((f) => f.status === "accepted"), [friends]);
  const isFriend = (id: string) => accepted.some((f) => f.id === id);
  const has = (id: string) => picked.some((p) => p.id === id);
  const toggle = (p: Person) => onPick(has(p.id) ? picked.filter((x) => x.id !== p.id) : [...picked, p]);

  // Search as you type, once it looks like a full Wisdawn ID or number.
  useEffect(() => {
    const v = q.trim().replace(/^@/, "");
    const digits = v.replace(/\s/g, "");
    if (!c.id || !(/^[a-z]{2,12}\.[a-z]{6,24}$/i.test(v) || /^\d{10}$/.test(digits))) {
      const t = window.setTimeout(() => setFound(null), 0);
      return () => window.clearTimeout(t);
    }
    let live = true;
    const t = window.setTimeout(() => {
      setBusy(true);
      findPeople(v)
        .then((r) => live && setFound(r))
        .catch((e: Error) => live && setNote(e.message))
        .finally(() => live && setBusy(false));
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [q, c.id]);

  if (!c.configured || !c.id)
    return (
      <div className="rounded-2xl bg-subtle/60 p-4 text-small font-semibold text-fg-2">
        Sign in with Face ID to invite friends by their Wisdawn ID.{" "}
        <Link href="/settings" className="font-bold text-ink underline">
          Open Settings
        </Link>
      </div>
    );

  const Row = ({ p, action }: { p: Person; action: React.ReactNode }) => (
    <li className="flex items-center gap-3 rounded-2xl bg-subtle/60 p-2.5">
      <PersonAvatar name={p.display_name ?? p.handle} look={(p.look ?? undefined) as AvatarLook | undefined} size={40} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{p.display_name || p.handle}</span>
        <span className="block truncate text-caption font-semibold text-fg-3">
          @{p.handle}
          {p.wis_number ? ` · ${formatWisNumber(p.wis_number)}` : ""}
        </span>
      </span>
      {action}
    </li>
  );

  const pickBtn = (p: Person) => (
    <button type="button" onClick={() => toggle(p)} aria-pressed={has(p.id)} className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-small font-bold", has(p.id) ? "bg-[#1f2fa8] text-white" : "bg-[var(--bg)] text-fg")}>
      {has(p.id) ? <Check className="size-4" aria-hidden /> : null}
      {has(p.id) ? "Invited" : "Invite"}
    </button>
  );

  return (
    <div className="grid gap-3">
      <label className="flex items-center gap-2 rounded-2xl bg-subtle/70 px-3">
        <Search className="size-4 text-fg-3" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Wisdawn ID or number, e.g. amira.boldmeadow" aria-label="Find someone by Wisdawn ID or number" className="h-11 min-w-0 flex-1 bg-transparent font-semibold outline-none" />
        {busy ? <Loader2 className="size-4 animate-spin text-fg-3" aria-hidden /> : q ? (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="grid size-7 place-items-center rounded-full hover:bg-subtle">
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </label>
      {note ? <p className="text-caption font-semibold text-bad">{note}</p> : null}

      {found ? (
        found.length ? (
          <ul className="grid gap-2">
            {found.map((p) => (
              <Row
                key={p.id}
                p={p}
                action={
                  isFriend(p.id) ? (
                    pickBtn(p)
                  ) : (
                    <button
                      type="button"
                      disabled={asked[p.id]}
                      onClick={() =>
                        void addFriend(p.id)
                          .then(() => setAsked((a) => ({ ...a, [p.id]: true })))
                          .catch((e: Error) => setNote(e.message))
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--bg)] px-3.5 text-small font-bold disabled:opacity-60"
                    >
                      <UserPlus className="size-4" aria-hidden /> {asked[p.id] ? "Request sent" : "Add friend"}
                    </button>
                  )
                }
              />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-subtle/60 p-3 text-small font-semibold text-fg-2">No one has that Wisdawn ID or number, or they chose not to be found.</p>
        )
      ) : null}

      <p className="px-1 text-caption font-bold text-fg-3">{friends === null ? "Loading your friends…" : accepted.length ? "Your friends" : "No friends yet: find someone by their Wisdawn ID above."}</p>
      {accepted.length ? (
        <ul className="grid max-h-72 gap-2 overflow-y-auto">
          {accepted.map((f) => (
            <Row key={f.id} p={f} action={pickBtn(f)} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
