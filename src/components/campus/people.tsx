"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, MessageCircle, Phone, Plus, Send, ShieldCheck, Trash2, UserPlus, Users, Video } from "lucide-react";
import { PersonAvatar } from "@/components/art/avatar";
import { Dialog, useToast } from "@/components/ui/overlays";
import { cloud, myFriends, useCloud, type Friend } from "@/lib/cloud";
import { createGroup, deleteMessage, dmRoom, ensureChatKey, groupRoom, leaveGroup, loadRoom, myGroups, onMessages, send, type ChatGroup, type ChatMessage, type KeyStatus } from "@/lib/chat";
import { newRoomCode } from "@/lib/live-room";
import { cn } from "@/lib/cn";
import { Btn, Empty, field, Pane, Tile } from "./ui";

type Thread = { room: string; name: string; look?: unknown; group?: ChatGroup };

/** People: friends, private chats, voice and video calls, and groups. Every message is end-to-end encrypted. */
export function PeopleView() {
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

  if (!c.configured || status === "no-cloud")
    return <Empty icon={Users} title="Chats and calls are coming to this site" body="Private chats, groups and calls use the Wisdawn cloud, which isn't switched on for this site yet. Your desk, syllabus and planner work now." />;
  if (status === "checking") return <Pane><p className="text-small font-semibold text-fg-2">Opening your chats…</p></Pane>;
  if (status === "signed-out")
    return (
      <Empty icon={Lock} title="Sign in to talk with friends" body="Chats and calls belong to your Wisdawn account. Sign in with Face ID or your passkey once on this device.">
        <Link href="/settings#account" className="inline-flex h-10 items-center rounded-full bg-[#1f2fa8] px-4 text-small font-bold text-white">Sign in</Link>
      </Empty>
    );
  if (status === "not-set-up")
    return <Empty icon={Users} title="Chats are being switched on" body="The Wisdawn cloud is getting its private chat rooms ready. Check back soon. Meetings already work from the Meetings tab." />;
  if (status === "other-device")
    return (
      <Empty icon={Lock} title="Your chats are locked to another device" body="Messages are encrypted for the device where you first opened Campus. Bring them here with your backup (Settings, Bring my progress), or start fresh on this device: older messages stay locked here.">
        <Link href="/settings#account" className="inline-flex h-10 items-center rounded-full bg-subtle px-4 text-small font-bold">Bring my backup</Link>
        <Btn onClick={() => void check(true)} disabled={busy}>Start fresh here</Btn>
      </Empty>
    );
  return <Chats me={c.id!} />;
}

function Chats({ me }: { me: string }) {
  const { toast } = useToast();
  const [friends, setFriends] = useState<Friend[] | null>(null);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [open, setOpen] = useState<Thread | null>(null);
  const [unread, setUnread] = useState<Record<string, number>>({});
  const [making, setMaking] = useState(false);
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
      if (m.room !== openRef.current && m.sender !== me) setUnread((u) => ({ ...u, [m.room]: (u[m.room] ?? 0) + 1 }));
      if (m.room.startsWith("g:") && !groups.some((g) => `g:${g.id}` === m.room)) void reload();
    });
    return () => {
      window.clearTimeout(t);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, me]);

  const accepted = (friends ?? []).filter((f) => f.status === "accepted");
  const requests = (friends ?? []).filter((f) => f.status === "pending" && f.incoming).length;
  const pick = (t: Thread) => {
    setOpen(t);
    setUnread((u) => ({ ...u, [t.room]: 0 }));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className={cn("grid content-start gap-5", open && "hidden lg:grid")}>
        <Pane
          title="Friends"
          action={
            <Link href="/friends" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
              <UserPlus className="size-4" aria-hidden /> Add{requests ? <span className="rounded-full bg-[#1f2fa8] px-1.5 text-caption text-white">{requests}</span> : null}
            </Link>
          }
        >
          {friends === null ? (
            <p className="text-small font-semibold text-fg-2">Loading…</p>
          ) : accepted.length ? (
            <ul className="grid gap-1">
              {accepted.map((f) => {
                const room = dmRoom(me, f.id);
                return (
                  <li key={f.id}>
                    <button type="button" onClick={() => pick({ room, name: f.display_name ?? `@${f.handle}`, look: f.look })} className={cn("flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-subtle", open?.room === room && "bg-ink-soft")}>
                      <PersonAvatar name={f.display_name ?? f.handle} look={f.look as never} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{f.display_name ?? f.handle}</span>
                        <span className="block truncate text-caption font-semibold text-fg-3">@{f.handle}</span>
                      </span>
                      {unread[room] ? <span className="rounded-full bg-[#1f2fa8] px-2 py-0.5 text-caption font-bold text-white">{unread[room]}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-small font-semibold text-fg-2">Add friends by their Wisdawn ID or by scanning their account card. Chats open here once they accept.</p>
          )}
        </Pane>
        <Pane title="Groups" action={<Btn kind="quiet" onClick={() => setMaking(true)} disabled={!accepted.length}><Plus className="size-4" aria-hidden /> New</Btn>}>
          {groups.length ? (
            <ul className="grid gap-1">
              {groups.map((g) => {
                const room = groupRoom(g.id);
                return (
                  <li key={g.id}>
                    <button type="button" onClick={() => pick({ room, name: g.name, group: g })} className={cn("flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-subtle", open?.room === room && "bg-ink-soft")}>
                      <Tile icon={Users} size={44} />
                      <span className="min-w-0 flex-1 truncate font-bold">{g.name}</span>
                      {unread[room] ? <span className="rounded-full bg-[#1f2fa8] px-2 py-0.5 text-caption font-bold text-white">{unread[room]}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-small font-semibold text-fg-2">Make a group with friends for a class, a project or a study team.</p>
          )}
        </Pane>
        <p className="flex items-start gap-2 px-2 text-caption font-semibold text-fg-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-good" aria-hidden /> Messages are end-to-end encrypted on your device. Only accepted friends can message you, and young learners only talk with other young learners.
        </p>
      </div>
      <div className={cn(!open && "hidden lg:block")}>
        {open ? (
          <ThreadView key={open.room} me={me} thread={open} onBack={() => setOpen(null)} onLeft={() => { setOpen(null); void reload(); }} />
        ) : (
          <Empty icon={MessageCircle} title="Choose a chat" body="Pick a friend or a group to message, or call them with voice or video." />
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
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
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
    setSending(true);
    try {
      await send(thread.room, text);
      setText("");
      // The live feed adds it; load once more in case Realtime is slow.
      void loadRoom(thread.room).then(setMsgs).catch(() => {});
    } catch (e) {
      toast({ title: "Not sent", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    } finally {
      setSending(false);
    }
  };
  const call = async (video: boolean) => {
    const room = newRoomCode();
    try {
      await send(thread.room, video ? "Video call" : "Voice call", "call", { room, video });
      router.push(`/live?room=${room}&host=1&name=${encodeURIComponent(`${video ? "Video" : "Voice"} call with ${thread.name}`)}`);
    } catch (e) {
      toast({ title: "Couldn't start the call", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    }
  };
  const fmt = useMemo(() => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }), []);

  return (
    <section className="glass flex h-[min(72dvh,720px)] flex-col overflow-hidden rounded-[26px]" aria-label={`Chat with ${thread.name}`}>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <button type="button" onClick={onBack} className="grid size-9 place-items-center rounded-full hover:bg-subtle lg:hidden" aria-label="Back to chats"><ArrowLeft className="size-5" aria-hidden /></button>
        {thread.group ? <Tile icon={Users} size={40} /> : <PersonAvatar name={thread.name} look={thread.look as never} size={40} />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{thread.name}</span>
          <span className="flex items-center gap-1 text-caption font-semibold text-fg-3"><Lock className="size-3" aria-hidden /> End-to-end encrypted</span>
        </span>
        <button type="button" onClick={() => void call(false)} className="grid size-10 place-items-center rounded-full bg-subtle hover:bg-muted" aria-label="Voice call"><Phone className="size-[18px]" aria-hidden /></button>
        <button type="button" onClick={() => void call(true)} className="grid size-10 place-items-center rounded-full bg-[#1f2fa8] text-white" aria-label="Video call"><Video className="size-[18px]" aria-hidden /></button>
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
        ) : msgs.length ? (
          <ul className="grid gap-1.5">
            {msgs.map((m) => {
              const mine = m.sender === me;
              return (
                <li key={m.id} className={cn("group flex", mine ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[78%] rounded-[20px] px-3.5 py-2", mine ? "rounded-br-md bg-[#1f2fa8] text-white" : "rounded-bl-md bg-subtle", m.locked && "italic opacity-70")}>
                    {m.kind === "call" && m.call ? (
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
                    <span className={cn("mt-0.5 flex items-center justify-end gap-2 text-[11px] font-semibold", mine ? "text-white/70" : "text-fg-3")}>
                      {fmt.format(new Date(m.created_at))}
                      {mine ? (
                        <button type="button" onClick={() => void deleteMessage(m.id).then(() => setMsgs((l) => (l ?? []).filter((x) => x.id !== m.id)))} className="opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100" aria-label="Delete message">
                          <Trash2 className="size-3" aria-hidden />
                        </button>
                      ) : null}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-10 text-center text-small font-semibold text-fg-2">Say hello to {thread.name}.</p>
        )}
        <div ref={end} />
      </div>
      <form
        className="flex items-end gap-2 border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 4000))}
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
        <button type="submit" disabled={sending || !text.trim()} className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1f2fa8] text-white disabled:opacity-40" aria-label="Send">
          <Send className="size-5" aria-hidden />
        </button>
      </form>
    </section>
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
