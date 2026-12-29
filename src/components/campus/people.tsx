"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, CornerUpLeft, Download, File as FileIcon, Flag, Folder, Frown, Heart, Image as ImageIcon, Laugh, Loader2, Lock, MessageCircle, Paperclip, PartyPopper, Phone, Plus, Presentation, Search, Send, ShieldCheck, SmilePlus, Sparkles, ThumbsUp, Trash2, UserPlus, Users, Video, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { PersonAvatar } from "@/components/art/avatar";
import { Dialog, useToast } from "@/components/ui/overlays";
import { acceptFriend, addFriend, cloud, myFriends, mySuspension, myWisNumber, useCloud, type Friend, type Person } from "@/lib/cloud";
import { ConnectCard } from "./connect-card";
import { createGroup, deleteMessage, dmRoom, ensureChatKey, gatherReactions, groupRoom, inviteToMeeting, leaveGroup, loadRoom, MAX_FILE, myGroups, onMessages, openFile, react, REACTIONS, reportMessage, send, sendFile, type ChatFile, type ChatGroup, type ChatMessage, type KeyStatus, type Reaction, type ReportReason } from "@/lib/chat";

/** The six reactions, as icons (Wisdawn uses no emoji). */
const REACT_ICON: Record<Reaction, typeof Heart> = { heart: Heart, thumbs: ThumbsUp, laugh: Laugh, wow: Sparkles, clap: PartyPopper, sad: Frown };
const REACT_LABEL: Record<Reaction, string> = { heart: "Love", thumbs: "Like", laugh: "Funny", wow: "Wow", clap: "Well done", sad: "Sad" };
const dayLabel = (d: Date) => {
  const today = new Date();
  const y = new Date(today);
  y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", ...(d.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}) });
};
import { newRoomCode } from "@/lib/live-room";
import { cn } from "@/lib/cn";
import { checkMedia } from "@/lib/image-safety";
import { WritingTools } from "@/components/ui/writing-tools";
import { Btn, Empty, field, Pane, Tile } from "./ui";
import { AccountGate } from "@/components/account/account-gate";
import { PersonRow, ProfileSheet, TalkProfile, looksLikeWisdawnId, searchesPeople, usePeopleSearch } from "./talk-profile";
import { VoiceBubble, VoiceRecorder } from "./voice-note";
import { useTalkLive } from "@/lib/talk-live";
import { checkMessage, type MessageCheck } from "@/lib/message-safety";
import { useLearner } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";
import { chatListMounted, noteMessage, readRecent, readUnread, saveUnread, when, type Recent } from "@/lib/chat-recent";

type Thread = { room: string; name: string; look?: unknown; group?: ChatGroup; person?: Friend };

/** People: friends, private chats, voice and video calls, and groups. Every message is end-to-end encrypted. */
/**
 * talk: WisTalk, the messenger (friends and groups, search, voice and video calls).
 * study: Campus study groups only (learning together); personal chats live in WisTalk.
 */
export function PeopleView({ mode = "talk" }: { mode?: "talk" | "study" }) {
  const c = useCloud();
  const [status, setStatus] = useState<KeyStatus | "checking">("checking");
  const [busy, setBusy] = useState(false);
  const check = useCallback(async (replace = false) => {
    setBusy(true);
    try {
      setStatus(await ensureChatKey(replace));
    } catch {
      setStatus("no-cloud");
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    if (!c.ready) return;
    const t = window.setTimeout(() => void check(), 0);
    return () => window.clearTimeout(t);
  }, [c.ready, c.id, check]);

  if (!c.configured || (c.ready && !c.id) || status === "signed-out") return <AccountGate what={mode === "study" ? "Study groups" : "WisTalk"} />;
  if (status === "no-access")
    return (
      <Empty icon={Users} title="WisTalk needs database access switched on" body="The chat tables are there, but the app isn't allowed to use them yet. The owner runs supabase/FIX_ACCESS.sql once in the Supabase SQL Editor (a few lines; it keeps every privacy rule). WisTalk opens right after.">
        <Btn onClick={() => void check()} disabled={busy}>{busy ? "Checking…" : "Check again"}</Btn>
      </Empty>
    );
  if (status === "no-cloud")
    return (
      <Empty icon={Users} title="WisTalk couldn't connect" body="Wisdawn's cloud didn't answer just now. Check your internet connection, then try again.">
        <Btn onClick={() => void check()} disabled={busy}>{busy ? "Trying…" : "Try again"}</Btn>
      </Empty>
    );
  if (status === "checking") return <Pane><p className="text-small font-semibold text-fg-2">Opening your chats…</p></Pane>;
  if (status === "not-set-up")
    return (
      <Empty icon={Users} title="WisTalk needs its database update" body="The private chat tables aren't in Wisdawn's database yet. The owner runs supabase/RUN_ME.sql once in the Supabase SQL Editor; WisTalk opens right after.">
        <Btn onClick={() => void check()} disabled={busy}>{busy ? "Checking…" : "Check again"}</Btn>
      </Empty>
    );
  if (status === "other-device")
    return (
      <Empty icon={Lock} title="Your chats are locked to another device" body="Messages are encrypted for the device where you first opened Campus. Bring them here with your backup (Settings, Bring my progress), or start fresh on this device: older messages stay locked here.">
        <Link href="/settings#account" className="inline-flex h-10 items-center rounded-full bg-subtle px-4 text-small font-bold">Bring my backup</Link>
        <Btn onClick={() => void check(true)} disabled={busy}>Start fresh here</Btn>
      </Empty>
    );
  return <Chats me={c.id!} mode={mode} />;
}

function Chats({ me, mode }: { me: string; mode: "talk" | "study" }) {
  const { toast } = useToast();
  const [friends, setFriends] = useState<Friend[] | null>(null);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [open, setOpen] = useState<Thread | null>(null);
  const [unread, setUnreadState] = useState<Record<string, number>>({});
  const [recent, setRecent] = useState<Record<string, Recent>>({});
  const [now, setNow] = useState(0);
  // The person whose profile is open from search (looked at before adding them).
  const [viewing, setViewing] = useState<Person | null>(null);
  const setUnread = useCallback((f: (u: Record<string, number>) => Record<string, number>) => setUnreadState((u) => {
    const n = f(u);
    saveUnread(n);
    return n;
  }), []);
  useEffect(() => {
    chatListMounted(true);
    return () => chatListMounted(false);
  }, []);
  useEffect(() => {
    const t = window.setTimeout(() => {
      setUnreadState(readUnread());
      setRecent(readRecent());
      setNow(Date.now());
    }, 0);
    const i = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(i);
    };
  }, []);
  const [making, setMaking] = useState(false);
  const [find, setFind] = useState("");
  const [view, setView] = useState<"chats" | "groups">("chats");
  const openRef = useRef<string | null>(null);
  useEffect(() => {
    openRef.current = open?.room ?? null;
  }, [open]);

  const reload = useCallback(async () => {
    try {
      const [f, g] = await Promise.all([myFriends(), myGroups()]);
      setFriends(f);
      setGroups(g);
    } catch (e) {
      setFriends([]);
      toast({ title: "Couldn't load your people", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    }
  }, [toast]);
  useEffect(() => {
    const t = window.setTimeout(() => void reload(), 0);
    const stop = onMessages((m) => {
      setRecent({ ...noteMessage(m, me) });
      setNow(Date.now());
      if (m.room !== openRef.current && m.sender !== me && !m.react) setUnread((u) => ({ ...u, [m.room]: (u[m.room] ?? 0) + 1 }));
      if (m.room.startsWith("g:") && !groups.some((g) => `g:${g.id}` === m.room)) void reload();
    });
    return () => {
      window.clearTimeout(t);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, me]);

  // Previews for chats this device hasn't seen yet: open each room's newest message once (a few at a time).
  const filled = useRef(false);
  useEffect(() => {
    if (filled.current || friends === null) return;
    filled.current = true;
    const rooms = [...(friends ?? []).filter((f) => f.status === "accepted").map((f) => dmRoom(me, f.id)), ...groups.map((g) => groupRoom(g.id))];
    const have = readRecent();
    const todo = rooms.filter((r) => !have[r]).slice(0, 40);
    void (async () => {
      for (let k = 0; k < todo.length; k += 4) {
        await Promise.all(
          todo.slice(k, k + 4).map((room) =>
            loadRoom(room, 1)
              .then((list) => list[0] && noteMessage(list[0], me))
              .catch(() => null),
          ),
        );
      }
      setRecent(readRecent());
    })();
  }, [friends, groups, me]);

  const people = usePeopleSearch(find, mode === "talk");
  const [myNumber, setMyNumber] = useState<number | null>(null);
  useEffect(() => {
    if (mode !== "talk" || !me) return;
    let live = true;
    void myWisNumber().then((n) => live && setMyNumber(n));
    return () => {
      live = false;
    };
  }, [mode, me]);
  // A shared Wisdawn Connect link (/wistalk?find=@id) opens straight on that person's profile.
  useEffect(() => {
    if (mode !== "talk") return;
    const f = new URLSearchParams(window.location.search).get("find");
    if (f) {
      const t = window.setTimeout(() => setFind(f), 0);
      return () => window.clearTimeout(t);
    }
  }, [mode]);
  const needle = looksLikeWisdawnId(find) ? "" : find.trim().toLowerCase().replace(/^@/, "");
  const accepted = (friends ?? []).filter((f) => f.status === "accepted");
  const shownFriends = accepted.filter((f) => !needle || (f.display_name ?? "").toLowerCase().includes(needle) || f.handle.includes(needle)).sort((a, b) => (Date.parse(recent[dmRoom(me, b.id)]?.at ?? "") || 0) - (Date.parse(recent[dmRoom(me, a.id)]?.at ?? "") || 0) || (unread[dmRoom(me, b.id)] ?? 0) - (unread[dmRoom(me, a.id)] ?? 0));
  const shownGroups = groups.filter((g) => !needle || g.name.toLowerCase().includes(needle)).sort((a, b) => (Date.parse(recent[groupRoom(b.id)]?.at ?? "") || 0) - (Date.parse(recent[groupRoom(a.id)]?.at ?? "") || 0));
  const study = mode === "study";
  const showFriends = !study && view === "chats";
  const requests = (friends ?? []).filter((f) => f.status === "pending" && f.incoming).length;
  const [busyId, setBusyId] = useState<string | null>(null);
  // Adding and accepting right here in WisTalk (requests also show on the Wisdawn Connect card): one tap each.
  const friendAct = async (id: string, act: () => Promise<unknown>, done: string) => {
    setBusyId(id);
    try {
      await act();
      toast({ title: done, tone: "ok" });
      await reload();
    } catch (e) {
      toast({ title: "That didn't go through", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    } finally {
      setBusyId(null);
    }
  };
  const pick = (t: Thread) => {
    setOpen(t);
    setUnread((u) => ({ ...u, [t.room]: 0 }));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className={cn("grid content-start gap-5", open && "hidden lg:grid")}>
        {!study ? <ConnectCard friends={friends} wisNumber={myNumber} onChanged={() => void reload()} /> : null}
        <ProfileSheet
          me={me}
          person={viewing}
          friend={viewing ? (friends ?? []).find((f) => f.id === viewing.id) : undefined}
          onClose={() => setViewing(null)}
          onChanged={() => void reload()}
          onMessage={() => {
            if (!viewing) return;
            const fr = (friends ?? []).find((f) => f.id === viewing.id);
            setViewing(null);
            pick({ room: dmRoom(me, viewing.id), name: viewing.display_name ?? `${viewing.handle}`, look: viewing.look, person: fr });
          }}
        />
        <div className="grid gap-2">
          <label className="flex items-center gap-2 rounded-full bg-subtle/80 px-4">
            <Search className="size-4 text-fg-3" aria-hidden />
            <input value={find} onChange={(e) => setFind(e.target.value)} placeholder={study ? "Search study groups" : "Search chats, or find people by name, Wisdawn ID or number"} aria-label={study ? "Search study groups" : "Search chats, or find people by name, Wisdawn ID or number"} className="h-11 min-w-0 flex-1 bg-transparent font-semibold outline-none" />
          </label>
          {!study ? (
            <div role="tablist" aria-label="WisTalk" className="grid grid-cols-2 gap-1 rounded-full bg-subtle/70 p-1">
              {(["chats", "groups"] as const).map((v) => (
                <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn("h-9 rounded-full text-small font-bold capitalize", view === v ? "bg-[#1f2fa8] text-white" : "text-fg-2")}>
                  {v}
                </button>
              ))}
            </div>
          ) : (
            <p className="px-2 text-caption font-semibold text-fg-3">
              Study groups are for learning together. Personal chats and calls are in <Link href="/wistalk" className="font-bold text-ink underline">WisTalk</Link>.
            </p>
          )}
        </div>
        {!study && searchesPeople(find) ? (
          <div className="grid gap-2">
            <p className="px-2 text-caption font-bold text-fg-3">On Wisdawn</p>
            {people.found === null && !people.err ? <p className="px-2 text-small font-semibold text-fg-2">Looking…</p> : null}
            {people.err ? <p className="px-2 text-small font-semibold text-bad">{people.err}</p> : null}
            {people.found && !people.found.length ? (
              <p className="px-2 text-small font-semibold text-fg-2">
                {looksLikeWisdawnId(find) ? "Nobody can be found with that Wisdawn ID or number. Check it on their account card." : "Nobody found by that name. Try their Wisdawn ID or number from their account card."}
              </p>
            ) : null}
            {(people.found ?? []).map((p) => {
              const fr = (friends ?? []).find((f) => f.id === p.id);
              return (
                <div key={p.id} className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <PersonRow person={p} friend={fr} onOpen={() => setViewing(p)} />
                  </div>
                  {!fr ? (
                    <button type="button" disabled={busyId === p.id} onClick={() => void friendAct(p.id, () => addFriend(p.id), `Friend request sent to ${p.display_name ?? p.handle}`)} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#1f2fa8] px-4 text-small font-bold text-white disabled:opacity-60">
                      {busyId === p.id ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <UserPlus className="size-4" aria-hidden />} Add
                    </button>
                  ) : fr.status === "pending" && fr.incoming ? (
                    <button type="button" disabled={busyId === p.id} onClick={() => void friendAct(p.id, () => acceptFriend(p.id), `You and ${p.display_name ?? p.handle} are friends`)} className="h-10 shrink-0 rounded-full bg-[#1f2fa8] px-4 text-small font-bold text-white disabled:opacity-60">
                      Accept
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
        {showFriends ? (
        <Pane
          title="Chats"
          action={
            <Link href="/friends" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
              <UserPlus className="size-4" aria-hidden /> Add{requests ? <span className="rounded-full bg-[#1f2fa8] px-1.5 text-caption text-white">{requests}</span> : null}
            </Link>
          }
        >
          {friends === null ? (
            <p className="text-small font-semibold text-fg-2">Loading…</p>
          ) : shownFriends.length ? (
            <ul className="grid gap-1">
              {shownFriends.map((f) => {
                const room = dmRoom(me, f.id);
                return (
                  <li key={f.id}>
                    <button type="button" onClick={() => pick({ room, name: f.display_name ?? `${f.handle}`, look: f.look, person: f })} className={cn("flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-subtle", open?.room === room && "bg-ink-soft")}>
                      <PersonAvatar name={f.display_name ?? f.handle} look={f.look as never} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2">
                          <span className="min-w-0 flex-1 truncate font-bold">{f.display_name ?? f.handle}</span>
                          {recent[room] ? <span className={cn("shrink-0 text-caption font-semibold", unread[room] ? "text-[#1f2fa8] dark:text-[#9fb0ff]" : "text-fg-3")}>{when(recent[room].at, now)}</span> : null}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className={cn("min-w-0 flex-1 truncate text-caption font-semibold", unread[room] ? "text-fg" : "text-fg-3")}>{recent[room] ? `${recent[room].mine ? "You: " : ""}${recent[room].text}` : `${f.handle}`}</span>
                          {unread[room] ? <span className="shrink-0 rounded-full bg-[#1f2fa8] px-2 py-0.5 text-caption font-bold text-white">{unread[room]}</span> : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-small font-semibold text-fg-2">Add friends by their Wisdawn ID or by scanning their account card. Chats open here once they accept.</p>
          )}
        </Pane>
        ) : null}
        {study || view === "groups" ? (
        <Pane title={study ? "Study groups" : "Groups"} action={<Btn kind="quiet" onClick={() => setMaking(true)} disabled={!accepted.length}><Plus className="size-4" aria-hidden /> New</Btn>}>
          {shownGroups.length ? (
            <ul className="grid gap-1">
              {shownGroups.map((g) => {
                const room = groupRoom(g.id);
                return (
                  <li key={g.id}>
                    <button type="button" onClick={() => pick({ room, name: g.name, group: g })} className={cn("flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-subtle", open?.room === room && "bg-ink-soft")}>
                      <Tile icon={Users} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2">
                          <span className="min-w-0 flex-1 truncate font-bold">{g.name}</span>
                          {recent[room] ? <span className={cn("shrink-0 text-caption font-semibold", unread[room] ? "text-[#1f2fa8] dark:text-[#9fb0ff]" : "text-fg-3")}>{when(recent[room].at, now)}</span> : null}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className={cn("min-w-0 flex-1 truncate text-caption font-semibold", unread[room] ? "text-fg" : "text-fg-3")}>{recent[room] ? `${recent[room].mine ? "You: " : ""}${recent[room].text}` : "Group"}</span>
                          {unread[room] ? <span className="shrink-0 rounded-full bg-[#1f2fa8] px-2 py-0.5 text-caption font-bold text-white">{unread[room]}</span> : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-small font-semibold text-fg-2">{study ? "Make a study group with friends for a class, a project or exam revision." : needle ? "No group matches." : "Make a group with your friends."}</p>
          )}
        </Pane>
        ) : null}
        <p className="flex items-start gap-2 px-2 text-caption font-semibold text-fg-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> Messages are end-to-end encrypted on your device. Only accepted friends can message you, and young learners only talk with other young learners.
        </p>
      </div>
      <div className={cn(!open && "hidden lg:block")}>
        {open ? (
          <ThreadView key={open.room} me={me} thread={open} onBack={() => setOpen(null)} onLeft={() => { setOpen(null); void reload(); }} />
        ) : (
          <Empty icon={MessageCircle} title={study ? "Choose a study group" : "Choose a chat"} body={study ? "Pick a study group to share notes, ask questions and plan revision together." : "Pick a friend or a group to message, or call them with voice or video."} />
        )}
      </div>
      <NewGroup open={making} friends={accepted} onClose={() => setMaking(false)} onMade={() => { setMaking(false); void reload(); }} />
    </div>
  );
}

function ThreadView({ me, thread, onBack, onLeft }: { me: string; thread: Thread; onBack: () => void; onLeft: () => void }) {
  const router = useRouter();
  const { toast } = useToast();
  const [msgs, setMsgs] = useState<ChatMessage[] | null>(null);
  const [text, setText] = useState("");
  const [blocked, setBlocked] = useState<Exclude<MessageCheck, { ok: true }> | null>(null);
  const learner = useLearner();
  const audience = learner?.profile ? audienceOf(learner.profile) : "adult";
  const minor = audience === "child" || audience === "teen";
  const [sending, setSending] = useState(false);
  const live = useTalkLive(thread.room, me);
  const [attach, setAttach] = useState(false);
  const [upload, setUpload] = useState<string>("");
  const [rules, setRules] = useState<null | (() => void)>(null);
  const [reporting, setReporting] = useState<ChatMessage | null>(null);
  // Replying to a message (swipe it to the right, or tap Reply), and the message whose reaction picker is open.
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [picker, setPicker] = useState<string | null>(null);
  const holdTimer = useRef(0);
  const localSeq = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const media = useRef<HTMLInputElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const folder = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  /** The Campus rules are agreed once before the first photo, video or file. */
  const withRules = (go: () => void) => {
    let ok = false;
    try {
      ok = localStorage.getItem("wisdawn-campus-rules") === "1";
    } catch {}
    if (ok) go();
    else setRules(() => go);
  };
  const sendFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    const all = Array.from(list).slice(0, 40);
    const big = all.find((f) => f.size > MAX_FILE);
    if (big) toast({ title: "Too large to send", body: `${big.name} is over 24 MB.`, tone: "warn" });
    const ok = all.filter((f) => f.size <= MAX_FILE);
    for (let i = 0; i < ok.length; i++) {
      const f = ok[i];
      const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath;
      setUpload(ok.length > 1 ? `Checking and sending ${i + 1} of ${ok.length}…` : `Checking and sending ${f.name}…`);
      const safe = await checkMedia(f);
      if (!safe.safe) {
        toast({ title: `${f.name} wasn't sent`, body: `It looks like ${safe.why}, which Campus never allows.`, tone: "warn" });
        continue;
      }
      try {
        await sendFile(thread.room, f, path ? path.split("/").slice(0, -1).join("/") : undefined);
      } catch (e) {
        toast({ title: "Not sent", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
        break;
      }
    }
    setUpload("");
    void loadRoom(thread.room).then(setMsgs).catch(() => {});
  };
  useEffect(() => {
    let alive = true;
    loadRoom(thread.room)
      .then((m) => alive && setMsgs(m))
      .catch((e: Error) => {
        if (!alive) return;
        setMsgs([]);
        toast({ title: "Couldn't open the chat", body: e.message, tone: "warn" });
      });
    const stop = onMessages((m) => {
      if (m.room === thread.room) setMsgs((l) => (l && !l.some((x) => x.id === m.id) ? [...l, m] : l));
    });
    return () => {
      alive = false;
      stop();
    };
  }, [thread.room, toast]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs]);

  const submit = async () => {
    if (!text.trim()) return;
    // Wisdawn's message rules, checked here on the device (chats are end-to-end encrypted).
    const verdict = checkMessage(text, { minor: minor });
    if (!verdict.ok) {
      setBlocked(verdict);
      return;
    }
    setBlocked(null);
    setSending(true);
    try {
      await send(thread.room, text, "text", undefined, replyTo ? { id: replyTo.id, by: replyTo.sender === me ? "You" : thread.name, text: replyTo.text } : undefined);
      setText("");
      setReplyTo(null);
      // The live feed adds it; load once more in case Realtime is slow.
      void loadRoom(thread.room).then(setMsgs).catch(() => {});
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      // A paused account (by the Wisdawn team) can read but not send: say why, plainly.
      const paused = /row-level security|violates/i.test(m) ? await mySuspension().catch(() => null) : null;
      if (paused)
        toast({ title: "Your account is paused", body: `${paused.reason ?? "It broke the community rules."} ${paused.until ? `You can send messages again on ${new Date(paused.until).toLocaleDateString()}.` : "Write to Help and feedback if you think this is a mistake."}`, tone: "warn" });
      else toast({ title: "Not sent", body: m || "Try again.", tone: "warn" });
    } finally {
      setSending(false);
    }
  };
  const call = async (video: boolean) => {
    const room = newRoomCode();
    try {
      await send(thread.room, video ? "Video call" : "Voice call", "call", { room, video });
      router.push(`/live?room=${room}&host=1${thread.person?.handle ? `&with=${encodeURIComponent(thread.person.handle)}` : ""}&name=${encodeURIComponent(`${video ? "Video" : "Voice"} call with ${thread.name}`)}`);
    } catch (e) {
      toast({ title: "Couldn't start the call", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    }
  };
  const [profile, setProfile] = useState(false);
  const meet = async () => {
    if (!thread.person) return;
    const room = newRoomCode();
    const title = `Meeting with ${thread.name}`;
    try {
      await inviteToMeeting([thread.person.id], room, title);
      router.push(`/live?room=${room}&host=1&name=${encodeURIComponent(title)}`);
    } catch (e) {
      toast({ title: "Couldn't start the meeting", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    }
  };
  const fmt = useMemo(() => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }), []);
  // Reactions are messages of their own: gather each person's latest reaction onto the message it points at.
  const { shown, reactions } = useMemo(() => gatherReactions(msgs ?? []), [msgs]);
  const toggleReaction = async (m: ChatMessage, r: Reaction) => {
    setPicker(null);
    const mine = reactions.get(m.id)?.get(me);
    const next = mine === r ? null : r;
    // Shown at once; the locked reaction follows.
    localSeq.current += 1;
    const last = msgs?.at(-1)?.created_at ?? m.created_at;
    const local: ChatMessage = { id: `local-${localSeq.current}`, room: thread.room, sender: me, kind: "text", created_at: last, text: "", react: { to: m.id, r: next } };
    setMsgs((l) => [...(l ?? []), local]);
    try {
      await react(thread.room, m.id, next);
    } catch (e) {
      setMsgs((l) => (l ?? []).filter((x) => x.id !== local.id));
      toast({ title: "Not sent", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    }
  };
  const startReply = (m: ChatMessage) => {
    setPicker(null);
    setReplyTo(m);
    window.setTimeout(() => input.current?.focus(), 0);
  };

  return (
    <section className="glass flex h-[min(72dvh,720px)] flex-col overflow-hidden rounded-[26px]" aria-label={`Chat with ${thread.name}`}>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <button type="button" onClick={onBack} className="grid size-9 place-items-center rounded-full hover:bg-subtle lg:hidden" aria-label="Back to chats"><ArrowLeft className="size-5" aria-hidden /></button>
        <button type="button" disabled={!thread.person} onClick={() => setProfile(true)} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left enabled:hover:bg-subtle/60" aria-label={thread.person ? `${thread.name}'s profile` : undefined}>
          {thread.group ? <Tile icon={Users} size={40} /> : <PersonAvatar name={thread.name} look={thread.look as never} size={40} />}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-bold">{thread.name}</span>
            {live.typing ? (
              <span className="text-caption font-bold text-[#1f2fa8] dark:text-[#9fb0ff]">typing…</span>
            ) : live.online ? (
              <span className="flex items-center gap-1.5 text-caption font-bold text-ok-strong"><span className="size-2 rounded-full bg-ok" aria-hidden /> Online</span>
            ) : (
              <span className="flex items-center gap-1 text-caption font-semibold text-fg-3"><Lock className="size-3" aria-hidden /> End-to-end encrypted</span>
            )}
          </span>
        </button>
        <button type="button" onClick={() => void call(false)} className="grid size-10 place-items-center rounded-full bg-subtle hover:bg-muted" aria-label="Voice call"><Phone className="size-[18px]" aria-hidden /></button>
        <button type="button" onClick={() => void call(true)} className="grid size-10 place-items-center rounded-full bg-[#1f2fa8] text-white" aria-label="Video call"><Video className="size-[18px]" aria-hidden /></button>
        {thread.person ? (
          <button type="button" onClick={() => void meet()} className="hidden size-10 place-items-center rounded-full bg-subtle hover:bg-muted sm:grid" aria-label="Start a WisMeeting" title="Start a WisMeeting"><Presentation className="size-[18px]" aria-hidden /></button>
        ) : null}
        {thread.group ? (
          <button
            type="button"
            onClick={async () => {
              try {
                await leaveGroup(thread.group!.id);
                onLeft();
              } catch (e) {
                toast({ title: "Couldn't leave", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
              }
            }}
            className="grid size-10 place-items-center rounded-full bg-subtle text-bad hover:bg-muted"
            aria-label="Leave group"
          >
            <Trash2 className="size-[18px]" aria-hidden />
          </button>
        ) : null}
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {msgs === null ? (
          <p className="text-small font-semibold text-fg-2">Opening…</p>
        ) : shown.length ? (
          <ul className="grid gap-1">
            {shown.map((m, i) => {
              const mine = m.sender === me;
              const prev = shown[i - 1];
              const next = shown[i + 1];
              const day = new Date(m.created_at);
              const newDay = !prev || new Date(prev.created_at).toDateString() !== day.toDateString();
              // Messages close together from the same person sit as one group; the last one gets the tail.
              const joinPrev = prev && !newDay && prev.sender === m.sender && day.getTime() - Date.parse(prev.created_at) < 3 * 60_000;
              const joinNext = next && next.sender === m.sender && new Date(next.created_at).toDateString() === day.toDateString() && Date.parse(next.created_at) - day.getTime() < 3 * 60_000;
              const rx = reactions.get(m.id);
              const counts = rx ? REACTIONS.map((r) => [r, [...rx.values()].filter((x) => x === r).length] as const).filter(([, n]) => n > 0) : [];
              const plain = m.kind === "text" && !m.locked;
              return (
                <li key={m.id} id={`msg-${m.id}`} className={cn(joinPrev ? "mt-0" : "mt-1.5")}>
                  {newDay ? (
                    <p className="my-3 flex items-center gap-3 text-caption font-bold text-fg-3" aria-label={dayLabel(day)}>
                      <span className="h-px flex-1 bg-line" aria-hidden />
                      {dayLabel(day)}
                      <span className="h-px flex-1 bg-line" aria-hidden />
                    </p>
                  ) : null}
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className={cn("group relative flex items-end gap-1.5", mine ? "justify-end" : "justify-start")}
                  >
                    {mine ? <BubbleActions mine m={m} onReply={() => startReply(m)} onReact={() => setPicker((p) => (p === m.id ? null : m.id))} onDelete={() => void deleteMessage(m.id).then(() => setMsgs((l) => (l ?? []).filter((x) => x.id !== m.id)))} onReport={() => setReporting(m)} canCopy={plain} /> : null}
                    <motion.div
                      drag={plain || m.kind === "file" ? "x" : false}
                      dragDirectionLock
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={{ left: 0, right: 0.35 }}
                      onDragEnd={(_, info) => info.offset.x > 55 && startReply(m)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setPicker(m.id);
                      }}
                      onPointerDown={() => {
                        window.clearTimeout(holdTimer.current);
                        holdTimer.current = window.setTimeout(() => setPicker(m.id), 480);
                      }}
                      onPointerUp={() => window.clearTimeout(holdTimer.current)}
                      onPointerLeave={() => window.clearTimeout(holdTimer.current)}
                      className={cn(
                        "relative max-w-[78%] touch-pan-y rounded-[20px] px-3.5 py-2 shadow-[0_1px_0_rgb(0_0_0/0.04)]",
                        mine ? "bg-[linear-gradient(160deg,#2a3ccc,#1f2fa8)] text-white" : "bg-subtle",
                        mine ? (joinNext ? "rounded-br-[8px]" : "rounded-br-md") : joinNext ? "rounded-bl-[8px]" : "rounded-bl-md",
                        joinPrev && (mine ? "rounded-tr-[8px]" : "rounded-tl-[8px]"),
                        m.locked && "italic opacity-70",
                        counts.length && "mb-3",
                      )}
                    >
                      {m.re ? (
                        <button
                          type="button"
                          onClick={() => document.getElementById(`msg-${m.re!.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
                          className={cn("mb-1.5 block w-full rounded-xl border-l-[3px] px-2.5 py-1 text-left text-caption", mine ? "border-white/70 bg-white/15 text-white/90" : "border-[#2a3ccc] bg-black/5 text-fg-2 dark:bg-white/5")}
                        >
                          <span className="block font-bold">{m.re.by}</span>
                          <span className="line-clamp-2">{m.re.text || "A message"}</span>
                        </button>
                      ) : null}
                      {m.kind === "file" && m.file && m.file.type.startsWith("audio/") ? (
                        <VoiceBubble room={thread.room} f={m.file} mine={mine} />
                      ) : m.kind === "file" && m.file ? (
                        <FileBubble room={thread.room} f={m.file} mine={mine} />
                      ) : m.kind === "meeting" && m.call ? (
                        <span className="flex flex-wrap items-center gap-2 font-bold">
                          <Video className="size-4" aria-hidden />
                          WisMeeting: {m.text || "Meeting"}
                          <a href={`/live?room=${m.call.room}&name=${encodeURIComponent(m.text || "WisMeeting")}`} className={cn("ml-1 rounded-full px-2.5 py-1 text-caption", mine ? "bg-white/20 text-white" : "bg-[#1f2fa8] text-white")}>
                            {mine ? "Open" : "Join"}
                          </a>
                        </span>
                      ) : m.kind === "call" && m.call ? (
                        <span className="flex items-center gap-2 font-bold">
                          {m.call.video ? <Video className="size-4" aria-hidden /> : <Phone className="size-4" aria-hidden />}
                          {m.call.video ? "Video call" : "Voice call"}
                          {!mine ? (
                            <a href={`/live?room=${m.call.room}&name=${encodeURIComponent(`Call with ${thread.name}`)}`} className="ml-1 rounded-full bg-[#1f2fa8] px-2.5 py-1 text-caption text-white">Join</a>
                          ) : null}
                        </span>
                      ) : (
                        <span className="whitespace-pre-wrap break-words text-body">{m.text}</span>
                      )}
                      <span className={cn("mt-0.5 block text-right text-[11px] font-semibold", mine ? "text-white/70" : "text-fg-3")}>{fmt.format(day)}</span>
                      {counts.length ? (
                        <span className={cn("absolute -bottom-3 flex gap-1", mine ? "right-2" : "left-2")}>
                          {counts.map(([r, n]) => {
                            const Icon = REACT_ICON[r];
                            const minePick = rx?.get(me) === r;
                            return (
                              <button key={r} type="button" onClick={() => void toggleReaction(m, r)} aria-label={`${REACT_LABEL[r]}${n > 1 ? `, ${n}` : ""}${minePick ? ", yours: tap to take back" : ""}`} className={cn("inline-flex h-6 items-center gap-1 rounded-full border px-1.5 text-[11px] font-bold shadow-sm", minePick ? "border-[#2a3ccc] bg-[#e8ecff] text-[#1f2fa8] dark:bg-[#1f2a7a] dark:text-white" : "border-line bg-elevated text-fg-2")}>
                                <Icon className={cn("size-3.5", r === "heart" && "fill-current text-[#e11d48]")} aria-hidden />
                                {n > 1 ? n : null}
                              </button>
                            );
                          })}
                        </span>
                      ) : null}
                      <AnimatePresence>
                        {picker === m.id ? (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.85, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            className={cn("absolute bottom-full z-10 mb-2 flex gap-1 rounded-full border border-line bg-elevated p-1 shadow-[0_12px_30px_-10px_rgb(0_0_0/0.35)]", mine ? "right-0" : "left-0")}
                            role="toolbar"
                            aria-label="React"
                          >
                            {REACTIONS.map((r) => {
                              const Icon = REACT_ICON[r];
                              return (
                                <button key={r} type="button" onClick={() => void toggleReaction(m, r)} aria-label={REACT_LABEL[r]} className={cn("grid size-9 place-items-center rounded-full text-fg-2 transition-transform hover:scale-125 hover:bg-subtle", rx?.get(me) === r && "bg-[#e8ecff] text-[#1f2fa8]")}>
                                  <Icon className={cn("size-5", r === "heart" && "text-[#e11d48]")} aria-hidden />
                                </button>
                              );
                            })}
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </motion.div>
                    {!mine ? <BubbleActions m={m} onReply={() => startReply(m)} onReact={() => setPicker((p) => (p === m.id ? null : m.id))} onReport={() => setReporting(m)} canCopy={plain} /> : null}
                  </motion.div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-10 text-center text-small font-semibold text-fg-2">Say hello to {thread.name}.</p>
        )}
        <div ref={end} />
      </div>
      {upload ? <p className="flex items-center gap-2 border-t border-line px-4 py-2 text-caption font-bold text-fg-2"><Loader2 className="size-3.5 animate-spin" aria-hidden /> {upload}</p> : null}
      {text.trim().length > 20 ? (
        <div className="border-t border-line px-3 pt-2">
          {blocked ? (
            <div role="alert" className="flex items-start gap-2 rounded-2xl bg-bad-soft px-3 py-2 text-left">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden />
              <span className="min-w-0 flex-1 text-small">
                <span className="block font-bold">{blocked.title}</span>
                <span className="block font-semibold text-fg-2">{blocked.tip}</span>
              </span>
              <button type="button" onClick={() => setBlocked(null)} className="text-small font-bold underline">Edit</button>
            </div>
          ) : null}
          <WritingTools text={text} onReplace={setText} />
        </div>
      ) : null}
      {attach ? (
        <div className="grid grid-cols-3 gap-2 border-t border-line p-3">
          {[
            { label: "Photos and videos", icon: ImageIcon, el: media },
            { label: "Files", icon: FileIcon, el: files },
            { label: "Folder", icon: Folder, el: folder },
          ].map((a) => (
            <button key={a.label} type="button" onClick={() => withRules(() => { setAttach(false); a.el.current?.click(); })} className="flex flex-col items-center gap-1.5 rounded-2xl bg-subtle/70 p-3 text-caption font-bold hover:bg-muted">
              <Tile icon={a.icon} size={36} /> {a.label}
            </button>
          ))}
        </div>
      ) : null}
      <input ref={media} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => { void sendFiles(e.target.files); e.target.value = ""; }} />
      <input ref={files} type="file" multiple hidden onChange={(e) => { void sendFiles(e.target.files); e.target.value = ""; }} />
      <input ref={folder} type="file" multiple hidden {...({ webkitdirectory: "" } as Record<string, string>)} onChange={(e) => { void sendFiles(e.target.files); e.target.value = ""; }} />
      <AnimatePresence>
        {replyTo ? (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line">
            <div className="flex items-center gap-3 px-4 py-2">
              <CornerUpLeft className="size-4 shrink-0 text-[#2a3ccc]" aria-hidden />
              <span className="min-w-0 flex-1 border-l-[3px] border-[#2a3ccc] pl-2.5 text-caption">
                <span className="block font-bold">Replying to {replyTo.sender === me ? "yourself" : thread.name}</span>
                <span className="block truncate text-fg-2">{replyTo.text || (replyTo.kind === "file" ? replyTo.file?.name ?? "A file" : "A message")}</span>
              </span>
              <button type="button" onClick={() => setReplyTo(null)} className="grid size-8 place-items-center rounded-full hover:bg-subtle" aria-label="Cancel the reply">
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <form
        className="flex items-end gap-2 border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <button type="button" onClick={() => setAttach((v) => !v)} aria-expanded={attach} className={cn("grid size-11 shrink-0 place-items-center rounded-full transition-colors", attach ? "bg-[#1f2fa8] text-white" : "bg-subtle hover:bg-muted")} aria-label="Send a photo, video, file or folder">
          <Paperclip className="size-5" aria-hidden />
        </button>
        <textarea
          ref={input}
          value={text}
          onChange={(e) => {
            setText(e.target.value.slice(0, 4000));
            if (e.target.value.trim()) live.sayTyping();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
          rows={1}
          placeholder="Message"
          aria-label="Message"
          className="max-h-32 min-h-11 flex-1 resize-none rounded-[20px] border border-line bg-elevated/80 px-4 py-2.5 font-semibold outline-none focus:border-ink"
        />
        {text.trim() ? (
          <button type="submit" disabled={sending} className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1f2fa8] text-white disabled:opacity-40" aria-label="Send">
            <Send className="size-5" aria-hidden />
          </button>
        ) : (
          <VoiceRecorder disabled={sending} onSend={async (f) => { await sendFile(thread.room, f); }} />
        )}
      </form>
      <RulesSheet open={rules !== null} onClose={() => setRules(null)} onAgree={() => { try { localStorage.setItem("wisdawn-campus-rules", "1"); } catch {} const go = rules; setRules(null); go?.(); }} />
      <ReportSheet m={reporting} onClose={() => setReporting(null)} />
      <Dialog open={profile && Boolean(thread.person)} onClose={() => setProfile(false)} title={thread.name} size="sm">
        {thread.person ? <TalkProfile me={me} person={thread.person} friend={thread.person} onMessage={() => setProfile(false)} /> : null}
      </Dialog>
    </section>
  );
}

/** Reply, react, copy, and delete (your own) or report (someone else's): beside each message on hover or focus. */
function BubbleActions({ m, mine = false, onReply, onReact, onDelete, onReport, canCopy }: { m: ChatMessage; mine?: boolean; onReply: () => void; onReact: () => void; onDelete?: () => void; onReport: () => void; canCopy: boolean }) {
  const { toast } = useToast();
  const btn = "grid size-7 place-items-center rounded-full text-fg-3 hover:bg-subtle hover:text-fg";
  return (
    <span className={cn("mb-1 flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100", mine && "flex-row-reverse")}>
      <button type="button" onClick={onReply} className={btn} aria-label="Reply">
        <CornerUpLeft className="size-3.5" aria-hidden />
      </button>
      <button type="button" onClick={onReact} className={btn} aria-label="React">
        <SmilePlus className="size-3.5" aria-hidden />
      </button>
      {canCopy ? (
        <button
          type="button"
          onClick={() =>
            void navigator.clipboard
              .writeText(m.text)
              .then(() => toast({ title: "Copied", tone: "ok" }))
              .catch(() => {})
          }
          className={btn}
          aria-label="Copy"
        >
          <Copy className="size-3.5" aria-hidden />
        </button>
      ) : null}
      {mine && onDelete ? (
        <button type="button" onClick={onDelete} className={btn} aria-label="Delete message">
          <Trash2 className="size-3.5" aria-hidden />
        </button>
      ) : !mine ? (
        <button type="button" onClick={onReport} className={btn} aria-label="Report this message">
          <Flag className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </span>
  );
}

const RULES = [
  "No adult or sexual content of any kind: no photos, videos, drawings or links. It is never allowed, for anyone.",
  "No violence, gore, weapons, drugs or anything that could hurt someone.",
  "No bullying, hate, threats or sharing someone's photo without their permission.",
  "Only share what you have the right to share. Keep it kind, safe and professional.",
];

function RulesSheet({ open, onClose, onAgree }: { open: boolean; onClose: () => void; onAgree: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Campus rules" description="Wisdawn is for learners of every age, all over the world. Before you send photos, videos or files:">
      <ul className="grid gap-2">
        {RULES.map((r) => (
          <li key={r} className="flex items-start gap-2 rounded-2xl bg-subtle/70 p-3 text-small font-semibold"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />{r}</li>
        ))}
      </ul>
      <p className="mt-3 text-caption font-semibold text-fg-3">Anyone can report a message. Breaking these rules can close an account, and illegal content is reported to the authorities.</p>
      <Btn className="mt-3 w-full" onClick={onAgree}>I agree</Btn>
    </Dialog>
  );
}

function ReportSheet({ m, onClose }: { m: ChatMessage | null; onClose: () => void }) {
  const { toast } = useToast();
  const [reason, setReason] = useState<ReportReason>("adult");
  const [include, setInclude] = useState(true);
  const [busy, setBusy] = useState(false);
  const REASONS: [ReportReason, string][] = [["adult", "Adult or sexual content"], ["violence", "Violence or danger"], ["bullying", "Bullying or hate"], ["spam", "Spam or scam"], ["other", "Something else"]];
  return (
    <Dialog open={m !== null} onClose={onClose} title="Report this message" description="Reports go to the Wisdawn team. The person isn't told who reported them.">
      <div className="grid gap-2" role="radiogroup" aria-label="Reason">
        {REASONS.map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={reason === id} onClick={() => setReason(id)} className={cn("rounded-2xl border-2 px-4 py-3 text-left text-small font-bold", reason === id ? "border-ink bg-ink-soft" : "border-line")}>{label}</button>
        ))}
      </div>
      <label className="mt-3 flex items-start gap-2 text-small font-semibold"><input type="checkbox" checked={include} onChange={(e) => setInclude(e.target.checked)} className="mt-0.5 size-5 accent-[#1f2fa8]" /> Include what I saw, so the team can check it (messages are encrypted, so this is the only way they can see it).</label>
      <Btn
        className="mt-3 w-full"
        disabled={busy}
        onClick={async () => {
          if (!m) return;
          setBusy(true);
          try {
            await reportMessage(m, reason, include);
            toast({ title: "Reported", body: "Thank you. You can also remove this friend from Add friends.", tone: "ok" });
            onClose();
          } catch (e) {
            toast({ title: "Report not sent", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
          } finally {
            setBusy(false);
          }
        }}
      >
        Send report
      </Btn>
    </Dialog>
  );
}

function FileBubble({ room, f, mine }: { room: string; f: ChatFile; mine: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const visual = /^(image|video)\//.test(f.type);
  useEffect(() => {
    if (!visual || f.size > 12 * 1024 * 1024) return;
    let alive = true;
    // Opened and checked on this device before it's shown.
    openFile(room, f)
      .then(async (u) => {
        const blob = await (await fetch(u)).blob();
        const v = await checkMedia(blob, f.path);
        if (!alive) return;
        if (v.safe) setUrl(u);
        else setHidden(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [room, f, visual]);
  if (hidden)
    return (
      <span className="flex max-w-[260px] items-start gap-2 rounded-2xl bg-bad/10 p-3 text-small font-semibold text-fg">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden /> Hidden for your safety: this may break the Campus rules. You can report the message.
      </span>
    );
  const size = f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`;
  const download = async () => {
    try {
      const u = url ?? (await openFile(room, f));
      const a = document.createElement("a");
      a.href = u;
      a.download = f.name;
      a.click();
    } catch {
      setFailed(true);
    }
  };
  // eslint-disable-next-line @next/next/no-img-element -- a decrypted local image, not a web image
  if (url && f.type.startsWith("image/")) return <img src={url} alt={f.name} className="max-h-72 max-w-full rounded-2xl object-contain" />;
  if (url && f.type.startsWith("video/")) return <video src={url} controls playsInline className="max-h-72 max-w-full rounded-2xl" />;
  return (
    <button type="button" onClick={() => void download()} className={cn("flex min-w-[200px] items-center gap-3 rounded-2xl p-2 text-left", mine ? "bg-white/15" : "bg-elevated/70")}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#1f2fa8] text-white">{f.folder ? <Folder className="size-5" aria-hidden /> : <FileIcon className="size-5" aria-hidden />}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-small font-bold">{f.name}</span>
        <span className={cn("block truncate text-caption font-semibold", mine ? "text-white/70" : "text-fg-3")}>{failed ? "Couldn't open" : `${f.folder ? `${f.folder} · ` : ""}${size}`}</span>
      </span>
      <Download className="size-4 shrink-0" aria-hidden />
    </button>
  );
}

function NewGroup({ open, friends, onClose, onMade }: { open: boolean; friends: Friend[]; onClose: () => void; onMade: () => void }) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [pick, setPick] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} title="New group" description="Only your friends can join. Messages are end-to-end encrypted for everyone in the group.">
      <form
        className="grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!cloud()) return;
          setBusy(true);
          try {
            await createGroup(name, pick);
            setName("");
            setPick([]);
            onMade();
          } catch (err) {
            toast({ title: "Group not made", body: err instanceof Error ? err.message : "Try again.", tone: "warn" });
          } finally {
            setBusy(false);
          }
        }}
      >
        <input className={field} value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder="Group name, e.g. Physics study team" aria-label="Group name" />
        <ul className="grid max-h-64 gap-1 overflow-y-auto">
          {friends.map((f) => (
            <li key={f.id}>
              <label className="flex items-center gap-3 rounded-2xl p-2 hover:bg-subtle">
                <input type="checkbox" checked={pick.includes(f.id)} onChange={() => setPick((l) => (l.includes(f.id) ? l.filter((x) => x !== f.id) : l.length < 30 ? [...l, f.id] : l))} className="size-5 accent-[#1f2fa8]" />
                <PersonAvatar name={f.display_name ?? f.handle} look={f.look as never} size={36} />
                <span className="font-bold">{f.display_name ?? f.handle}</span>
              </label>
            </li>
          ))}
        </ul>
        <Btn type="submit" disabled={busy || !name.trim() || !pick.length}>{busy ? "Making the group…" : `Make group with ${pick.length || "friends"}`}</Btn>
      </form>
    </Dialog>
  );
}
