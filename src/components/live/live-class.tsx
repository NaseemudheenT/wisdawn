"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent as RPointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Copy, Hand, LogOut, MessageSquare, Mic, MicOff, MonitorUp, PenLine, Send, ShieldCheck, Users, Video, VideoOff, VolumeX, X } from "lucide-react";
import { readLearner } from "@/lib/learner-store";
import { chosenOutput } from "@/lib/audio-devices";
import { cleanRoom, LiveSession, MAX_PEOPLE, newRoomCode, validRoom, type LiveState, type PeerView, type Stroke } from "@/lib/live-room";
import { useToast } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";
import { clearActivity, islandNotice, setActivity } from "@/lib/live-activity";

type Params = { room: string; title: string; host: boolean; local: boolean };

/** The live classroom: a lobby to check your camera, a waiting room, then the class itself. */
export function LiveClass() {
  const [session, setSession] = useState<LiveSession | null>(null);
  const [params, setParams] = useState<Params>({ room: "", title: "", host: false, local: false });
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = { room: cleanRoom(q.get("room") ?? ""), title: (q.get("name") ?? "").slice(0, 80), host: q.get("host") === "1", local: q.get("via") === "local" };
    const x = new LiveSession(readLearner()?.profile?.name ?? "", p.local);
    const t = window.setTimeout(() => {
      setParams(p);
      setSession(x);
    }, 0);
    const bye = () => x.leave();
    window.addEventListener("pagehide", bye);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pagehide", bye);
      x.leave();
    };
  }, []);
  if (!session) return <div className="glass h-[60vh] animate-pulse rounded-xl" aria-busy="true" />;
  return <Live session={session} params={params} />;
}

function Live({ session, params }: { session: LiveSession; params: Params }) {
  const st = useSyncExternalStore(session.subscribe, session.get, session.get);
  const { toast } = useToast();
  useEffect(() => {
    if (!st.notice) return;
    toast({ title: st.notice.text, tone: "info" });
    islandNotice(/hand/.test(st.notice.text) ? "✋" : /join/.test(st.notice.text) ? "🚪" : "🔔", st.notice.text);
  }, [st.notice, toast]);
  return (
    <AnimatePresence mode="wait">
      {st.phase === "lobby" || st.phase === "connecting" ? (
        <motion.div key="lobby" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}>
          <Lobby session={session} st={st} params={params} />
        </motion.div>
      ) : st.phase === "waiting" ? (
        <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Waiting session={session} st={st} />
        </motion.div>
      ) : st.phase === "in" ? (
        <motion.div key="in" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
          <Room session={session} st={st} title={params.title} />
        </motion.div>
      ) : (
        <motion.div key="end" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Ended st={st} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------- lobby

function Lobby({ session, st, params }: { session: LiveSession; st: LiveState; params: Params }) {
  const [room, setRoom] = useState(params.room);
  const busy = st.phase === "connecting";
  const go = (code: string, host: boolean) => {
    if (!st.me.name.trim()) session.rename("Guest");
    const u = new URL(window.location.href);
    u.searchParams.set("room", code);
    window.history.replaceState(null, "", u);
    session.join(code, host);
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <section className="grid gap-3">
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#14231c] shadow-lg">
          {st.me.cam ? <VideoEl stream={st.local ?? new MediaStream()} muted mirror={!st.me.screen} /> : <Avatar name={st.me.name || "You"} big />}
          <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-small font-bold text-white">{st.me.cam ? "This is how you look" : "Your camera is off"}</p>
        </div>
        <div className="flex justify-center gap-3">
          <Round on={st.me.mic} onClick={() => void session.setMic(!st.me.mic)} label={st.me.mic ? "Turn microphone off" : "Turn microphone on"} icon={st.me.mic ? Mic : MicOff} />
          <Round on={st.me.cam} onClick={() => void session.setCamera(!st.me.cam)} label={st.me.cam ? "Turn camera off" : "Turn camera on"} icon={st.me.cam ? Video : VideoOff} />
        </div>
        {st.mediaError ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{st.mediaError}</p> : null}
      </section>
      <section className="glass grid content-start gap-4 rounded-xl p-6">
        <div>
          <p className="text-small font-bold text-ink">Live class</p>
          <h1 className="font-display text-h1 font-[700]">{params.title || "Meet your class"}</h1>
          <p className="mt-1 text-small font-semibold text-fg-2">Video, voice, screen sharing, a shared whiteboard and chat, for up to {MAX_PEOPLE} people.</p>
        </div>
        <label className="grid gap-1 text-small font-bold">
          Your name
          <input className="h-11 rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink" maxLength={40} value={st.me.name} onChange={(e) => session.rename(e.target.value)} placeholder="How the class will see you" />
        </label>
        {params.host && params.room ? (
          <button type="button" disabled={busy} onClick={() => go(params.room, true)} className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-60">
            {busy ? "Opening the room…" : "Start the class"}
          </button>
        ) : (
          <>
            <form
              className="grid gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (validRoom(room)) go(room, false);
              }}
            >
              <label className="grid gap-1 text-small font-bold">
                Room code
                <input className="h-12 rounded-xl border-2 border-line bg-elevated px-3 text-center font-display text-h3 uppercase tracking-[0.25em] outline-none focus:border-ink" maxLength={12} value={room} onChange={(e) => setRoom(cleanRoom(e.target.value))} placeholder="ROOMCODE" />
              </label>
              <button disabled={!validRoom(room) || busy} className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-50">
                {busy ? "Knocking…" : "Ask to join"}
              </button>
            </form>
            <div className="flex items-center gap-3 text-caption font-bold text-fg-3">
              <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
            </div>
            <button type="button" disabled={busy} onClick={() => go(newRoomCode(), true)} className="h-12 rounded-xl bg-subtle font-bold disabled:opacity-60">
              Start a new class as host
            </button>
          </>
        )}
        <p className="flex items-start gap-2 text-caption font-semibold text-fg-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          Video goes straight between the devices in the class. Nothing is recorded or kept afterwards. Anyone with the code can ask to join; the host decides who comes in.
        </p>
      </section>
    </div>
  );
}

function Waiting({ session, st }: { session: LiveSession; st: LiveState }) {
  return (
    <section className="glass mx-auto grid max-w-lg place-items-center gap-4 rounded-xl p-8 text-center">
      <span className="relative grid size-20 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-ink/25" />
        <span className="relative grid size-16 place-items-center rounded-full bg-brand text-white">
          <Users className="size-7" aria-hidden />
        </span>
      </span>
      <h1 className="font-display text-h2 font-[700]">Waiting for the host to let you in</h1>
      <p className="font-semibold text-fg-2">Room {st.room}. Keep this page open; the class opens here as soon as you&apos;re admitted.</p>
      <button type="button" onClick={() => session.leave()} className="h-11 rounded-xl bg-subtle px-5 font-bold">
        Cancel
      </button>
    </section>
  );
}

function Ended({ st }: { st: LiveState }) {
  const text =
    st.phase === "denied"
      ? "The host didn't let you in this time."
      : st.phase === "removed"
        ? "The host removed you from the class."
        : st.phase === "full"
          ? `The room is full. Live classes hold up to ${MAX_PEOPLE} people.`
          : st.phase === "error"
            ? st.error
            : "You left the class.";
  return (
    <section className="glass mx-auto grid max-w-lg gap-4 rounded-xl p-8 text-center">
      <h1 className="font-display text-h2 font-[700]">{text}</h1>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => window.location.reload()} className="h-11 rounded-xl bg-brand px-5 font-bold text-white">
          Back to the lobby
        </button>
        <Link href="/classes" className="inline-flex h-11 items-center rounded-xl bg-subtle px-5 font-bold">
          My classes
        </Link>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- the room

function Room({ session, st, title }: { session: LiveSession; st: LiveState; title: string }) {
  const { toast } = useToast();
  const [panel, setPanel] = useState<null | "chat" | "people">(null);
  const [board, setBoard] = useState(false);
  const [seen, setSeen] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const i = window.setInterval(() => setElapsed(Math.floor((performance.now() - start) / 1000)), 1000);
    return () => window.clearInterval(i);
  }, []);
  const unread = panel === "chat" ? 0 : st.chat.filter((l, i) => i >= seen && !l.mine).length;
  const people = st.peers.length + 1;
  const clock = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
  useEffect(() => {
    setActivity({ id: "live-class", icon: "🔴", title: title || "Live class", detail: `${people} ${people === 1 ? "person" : "people"} · ${clock}${st.me.mic ? "" : " · muted"}`, href: `/live?room=${st.room}`, priority: 3 });
  }, [title, people, clock, st.me.mic, st.room]);
  useEffect(() => () => clearActivity("live-class"), []);
  const openPanel = (p: "chat" | "people") => {
    setSeen(st.chat.length);
    setPanel(panel === p ? null : p);
  };
  const sharer = st.peers.find((p) => p.screen && p.conn === "connected");
  const spotlight = board || Boolean(sharer) || st.me.screen;
  const mine = useMemo(() => st.local ?? new MediaStream(), [st.local]);
  const me: PeerView = { ...st.me, conn: "connected", stream: mine };
  const tiles = [me, ...st.peers];
  const cols = tiles.length <= 1 ? "grid-cols-1" : tiles.length <= 4 ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-3";
  const canShare = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getDisplayMedia);
  const mm = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div className="grid grid-cols-1 gap-3">
      <header className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#13241c]/90 px-4 py-3 text-white shadow-lg backdrop-blur">
        <span className="size-2.5 animate-pulse rounded-full bg-[#ff5a5f]" aria-hidden />
        <h1 className="min-w-0 flex-1 truncate font-display text-h3 font-[700]">{title || "Live class"}</h1>
        <span className="font-mono text-small font-bold tabular-nums text-white/80">{mm}</span>
        <button type="button" onClick={() => void navigator.clipboard?.writeText(st.room).then(() => toast({ title: "Room code copied", tone: "ok" }))} className="inline-flex h-9 items-center gap-2 rounded-full bg-white/12 px-3 text-small font-bold">
          {st.room} <Copy className="size-3.5" aria-hidden />
        </button>
        <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 px-3 text-small font-bold">
          <Users className="size-4" aria-hidden /> {tiles.length}
        </span>
      </header>

      <AnimatePresence>
        {st.me.host && st.knocks.length ? (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass grid gap-2 rounded-xl p-3" role="status">
            {st.knocks.map((k) => (
              <div key={k.id} className="flex flex-wrap items-center gap-2">
                <Avatar name={k.name} />
                <p className="min-w-0 flex-1 font-bold">{k.name} wants to join</p>
                <button type="button" onClick={() => session.deny(k.id)} className="h-9 rounded-full bg-subtle px-4 text-small font-bold">
                  Deny
                </button>
                <button type="button" onClick={() => session.admit(k.id)} className="h-9 rounded-full bg-brand px-4 text-small font-bold text-white">
                  Admit
                </button>
              </div>
            ))}
            {st.knocks.length > 1 ? (
              <button type="button" onClick={() => st.knocks.forEach((k) => session.admit(k.id))} className="h-9 justify-self-end rounded-full bg-ink-soft px-4 text-small font-bold text-ink">
                Admit everyone
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={cn("grid gap-3", panel && "lg:grid-cols-[minmax(0,1fr)_340px]")}>
        <div className="grid min-w-0 gap-3">
          {spotlight ? (
            <>
              <div className="relative overflow-hidden rounded-2xl">
                {board ? (
                  <Board strokes={st.strokes} onDraw={(s) => session.draw(s)} onClear={st.me.host ? () => session.clearBoard() : undefined} />
                ) : sharer ? (
                  <Tile p={sharer} big />
                ) : (
                  <Tile p={me} me big />
                )}
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {tiles.map((p) => (
                  <div key={p.id} className="w-40 shrink-0 sm:w-52">
                    <Tile p={p} me={p.id === st.me.id} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className={cn("grid gap-3", cols)}>
              {tiles.map((p) => (
                <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                  <Tile p={p} me={p.id === st.me.id} />
                </motion.div>
              ))}
            </div>
          )}
          {tiles.length === 1 ? (
            <p className="text-center text-small font-semibold text-fg-2">
              You&apos;re the only one here. Share the room code <b>{st.room}</b> with your class.
            </p>
          ) : null}
        </div>
        <AnimatePresence>
          {panel ? (
            <motion.aside key={panel} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} className="glass flex max-h-[70vh] min-h-80 flex-col rounded-xl">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <h2 className="font-display text-h3 font-[650]">{panel === "chat" ? "Class chat" : `People (${tiles.length})`}</h2>
                <button type="button" aria-label="Close panel" onClick={() => setPanel(null)} className="grid size-9 place-items-center rounded-full hover:bg-subtle">
                  <X className="size-4" aria-hidden />
                </button>
              </div>
              {panel === "chat" ? <Chat session={session} st={st} /> : <People session={session} st={st} tiles={tiles} />}
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>

      <nav aria-label="Class controls" className="sticky bottom-[calc(12px+env(safe-area-inset-bottom))] z-10 mx-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full bg-[#13241c]/92 p-2 shadow-xl backdrop-blur">
        <Round dark on={st.me.mic} onClick={() => void session.setMic(!st.me.mic)} label={st.me.mic ? "Mute" : "Unmute"} icon={st.me.mic ? Mic : MicOff} />
        <Round dark on={st.me.cam} onClick={() => void session.setCamera(!st.me.cam)} label={st.me.cam ? "Stop video" : "Start video"} icon={st.me.cam ? Video : VideoOff} />
        {canShare ? <Round dark on={st.me.screen} toggle onClick={() => void session.setScreen(!st.me.screen)} label={st.me.screen ? "Stop sharing" : "Share screen"} icon={MonitorUp} /> : null}
        <Round dark on={st.me.hand} toggle onClick={() => session.setHand(!st.me.hand)} label={st.me.hand ? "Lower hand" : "Raise hand"} icon={Hand} />
        <Round dark on={board} toggle onClick={() => setBoard(!board)} label={board ? "Close whiteboard" : "Whiteboard"} icon={PenLine} />
        <Round dark on={panel === "chat"} toggle onClick={() => openPanel("chat")} label="Chat" icon={MessageSquare} badge={unread} />
        <Round dark on={panel === "people"} toggle onClick={() => openPanel("people")} label="People" icon={Users} />
        <button type="button" onClick={() => session.leave()} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#e5484d] px-5 font-bold text-white">
          <LogOut className="size-5" aria-hidden /> Leave
        </button>
      </nav>
      {st.mediaError ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{st.mediaError}</p> : null}
    </div>
  );
}

function People({ session, st, tiles }: { session: LiveSession; st: LiveState; tiles: PeerView[] }) {
  return (
    <div className="flex-1 overflow-y-auto p-3">
      {st.me.host && st.peers.length ? (
        <button type="button" onClick={() => session.muteOthers()} className="mb-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-subtle text-small font-bold">
          <VolumeX className="size-4" aria-hidden /> Mute everyone else
        </button>
      ) : null}
      <ul className="grid gap-1">
        {tiles.map((p) => (
          <li key={p.id} className="flex items-center gap-2 rounded-lg px-2 py-2">
            <Avatar name={p.name} />
            <span className="min-w-0 flex-1 truncate font-semibold">
              {p.name || "Guest"}
              {p.id === st.me.id ? " (you)" : ""}
              {p.host ? <span className="ml-1 text-caption font-bold text-ink">host</span> : null}
            </span>
            {p.hand ? <Hand className="size-4 text-warn" aria-label="Hand raised" /> : null}
            {p.mic ? <Mic className="size-4 text-fg-3" aria-label="Microphone on" /> : <MicOff className="size-4 text-fg-3" aria-label="Muted" />}
            {st.me.host && p.id !== st.me.id ? (
              <span className="flex gap-1">
                {p.mic ? (
                  <button type="button" onClick={() => session.muteOthers(p.id)} className="h-8 rounded-full bg-subtle px-2 text-caption font-bold">
                    Mute
                  </button>
                ) : null}
                <button type="button" onClick={() => session.remove(p.id)} className="h-8 rounded-full bg-subtle px-2 text-caption font-bold">
                  Remove
                </button>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chat({ session, st }: { session: LiveSession; st: LiveState }) {
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Newer browsers return a promise from scrollIntoView, so never return its result from an effect.
    void end.current?.scrollIntoView({ block: "end" });
  }, [st.chat.length]);
  return (
    <>
      <div className="flex-1 overflow-y-auto p-3" aria-live="polite">
        {st.chat.length ? (
          st.chat.map((l) => (
            <div key={l.id} className={cn("mb-2 max-w-[85%] rounded-2xl px-3 py-2", l.mine ? "ml-auto bg-brand text-white" : "bg-subtle")}>
              {!l.mine ? <p className="text-caption font-bold text-ink">{l.name}</p> : null}
              <p className="whitespace-pre-wrap break-words text-small font-semibold">{l.text}</p>
            </div>
          ))
        ) : (
          <p className="text-small font-semibold text-fg-3">Messages are seen by everyone in the class and disappear when it ends.</p>
        )}
        <div ref={end} />
      </div>
      <form
        className="flex gap-2 border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault();
          session.say(text);
          setText("");
        }}
      >
        <input className="h-11 min-w-0 flex-1 rounded-full border-2 border-line bg-elevated px-4 font-semibold outline-none focus:border-ink" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="Message the class" aria-label="Message" />
        <button aria-label="Send" className="grid size-11 place-items-center rounded-full bg-brand text-white">
          <Send className="size-4" aria-hidden />
        </button>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- pieces

function Round({ on, onClick, label, icon: Icon, dark, toggle, badge }: { on: boolean; onClick: () => void; label: string; icon: typeof Mic; dark?: boolean; toggle?: boolean; badge?: number }) {
  // Mic and camera are red when off; other buttons light up when on.
  const off = !toggle && !on;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={on}
      className={cn(
        "relative grid size-12 place-items-center rounded-full transition-colors",
        off ? "bg-[#e5484d] text-white" : toggle && on ? "bg-white text-[#13241c]" : dark ? "bg-white/14 text-white hover:bg-white/22" : "bg-subtle hover:bg-line",
      )}
    >
      <Icon className="size-5" aria-hidden />
      {badge ? <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-[#ff5a5f] px-1 text-[11px] font-bold text-white">{badge}</span> : null}
    </button>
  );
}

function Avatar({ name, big }: { name: string; big?: boolean }) {
  const letter = (name.trim()[0] ?? "?").toUpperCase();
  return (
    <span className={cn("grid place-items-center rounded-full bg-[linear-gradient(160deg,#3aa572,#1f4d3a)] font-display font-[700] text-white", big ? "absolute inset-0 m-auto size-24 text-[40px]" : "size-9 shrink-0 text-small")} aria-hidden>
      {letter}
    </span>
  );
}

function VideoEl({ stream, muted, mirror, hidden }: { stream: MediaStream; muted?: boolean; mirror?: boolean; hidden?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (v.srcObject !== stream) v.srcObject = stream;
    const sink = (v as HTMLVideoElement & { setSinkId?: (id: string) => Promise<void> }).setSinkId;
    if (!muted && sink) void sink.call(v, chosenOutput()).catch(() => {});
    void v.play().catch(() => {});
  }, [stream, muted]);
  return <video ref={ref} autoPlay playsInline muted={muted} className={cn("absolute inset-0 size-full object-cover", mirror && "-scale-x-100", hidden && "opacity-0")} />;
}

function useSpeaking(stream: MediaStream, on: boolean) {
  const [speaking, setSpeaking] = useState(false);
  const track = stream.getAudioTracks()[0] ?? null;
  useEffect(() => {
    if (!on || !track) return;
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const an = ctx.createAnalyser();
    an.fftSize = 512;
    const src = ctx.createMediaStreamSource(new MediaStream([track]));
    src.connect(an);
    const buf = new Uint8Array(an.fftSize);
    let last = false;
    const i = window.setInterval(() => {
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (const b of buf) sum += (b - 128) * (b - 128);
      const now = Math.sqrt(sum / buf.length) > 6;
      if (now !== last) setSpeaking((last = now));
    }, 180);
    return () => {
      window.clearInterval(i);
      src.disconnect();
      void ctx.close();
      setTimeout(() => setSpeaking(false), 0);
    };
  }, [track, on]);
  return speaking;
}

function Tile({ p, me, big }: { p: PeerView; me?: boolean; big?: boolean }) {
  const showVideo = (p.cam || p.screen) && p.stream.getVideoTracks().length > 0;
  const speaking = useSpeaking(p.stream, p.mic);
  const connecting = !me && p.conn !== "connected";
  return (
    <div className={cn("relative aspect-video overflow-hidden rounded-2xl bg-[#14231c] ring-2 transition-shadow", speaking ? "ring-[#3ddc84] shadow-[0_0_0_4px_rgb(61_220_132/0.25)]" : "ring-transparent", big && "min-h-[38vh]")}>
      <VideoEl stream={p.stream} muted={me} mirror={me && !p.screen} hidden={!showVideo} />
      {!showVideo ? <Avatar name={p.name || "Guest"} big /> : null}
      {connecting ? <p className="absolute inset-x-0 top-3 text-center text-caption font-bold text-white/80">{p.conn === "failed" ? "Couldn't connect" : "Connecting…"}</p> : null}
      <div className="absolute inset-x-2 bottom-2 flex items-center gap-1.5">
        <span className="max-w-full truncate rounded-full bg-black/55 px-2.5 py-1 text-caption font-bold text-white">
          {p.name || "Guest"}
          {me ? " (you)" : ""}
          {p.screen ? " · sharing" : ""}
        </span>
        {!p.mic ? (
          <span className="grid size-6 place-items-center rounded-full bg-[#e5484d] text-white" aria-label="Muted">
            <MicOff className="size-3.5" aria-hidden />
          </span>
        ) : null}
      </div>
      <AnimatePresence>
        {p.hand ? (
          <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-[#ffc53d] text-[#13241c]" aria-label="Hand raised">
            <Hand className="size-5" aria-hidden />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

const INKS = ["#1f2937", "#e5484d", "#2f6fdc", "#2f8f5c", "#e8a33d"];

/** A shared whiteboard: every stroke appears on everyone's board. */
function Board({ strokes, onDraw, onClear }: { strokes: Stroke[]; onDraw: (s: Stroke) => void; onClear?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<number[] | null>(null);
  const [ink, setInk] = useState(INKS[0]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const paint = (extra?: { pts: number[]; color: string }) => {
    const c = canvas.current;
    if (!c || !size.w) return;
    const dpr = window.devicePixelRatio || 1;
    if (c.width !== Math.round(size.w * dpr)) {
      c.width = Math.round(size.w * dpr);
      c.height = Math.round(size.h * dpr);
    }
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size.w, size.h);
    g.lineCap = g.lineJoin = "round";
    for (const s of extra ? [...strokes, { id: "live", w: 3, ...extra }] : strokes) {
      g.strokeStyle = s.color;
      g.lineWidth = s.w * (size.w / 800);
      g.beginPath();
      for (let i = 0; i < s.pts.length; i += 2) {
        const x = s.pts[i] * size.w;
        const y = s.pts[i + 1] * size.h;
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }
  };
  useEffect(paint);

  const at = (e: RPointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * 1000) / 1000, Math.round(((e.clientY - r.top) / r.height) * 1000) / 1000];
  };
  return (
    <div className="relative aspect-video min-h-[38vh] overflow-hidden rounded-2xl bg-white shadow-inner">
      <canvas
        ref={canvas}
        className="absolute inset-0 size-full touch-none"
        aria-label="Shared whiteboard"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          live.current = at(e);
        }}
        onPointerMove={(e) => {
          if (!live.current) return;
          live.current.push(...at(e));
          paint({ pts: live.current, color: ink });
        }}
        onPointerUp={() => {
          const pts = live.current;
          live.current = null;
          if (pts && pts.length >= 4) onDraw({ id: crypto.randomUUID(), color: ink, w: 3, pts });
        }}
      />
      <div className="absolute left-3 top-3 flex gap-1.5 rounded-full bg-[#13241c]/85 p-1.5">
        {INKS.map((c) => (
          <button key={c} type="button" aria-label={`Pen colour ${c}`} aria-pressed={ink === c} onClick={() => setInk(c)} className={cn("size-7 rounded-full border-2", ink === c ? "border-white" : "border-transparent")} style={{ background: c }} />
        ))}
        {onClear ? (
          <button type="button" onClick={onClear} className="h-7 rounded-full bg-white/15 px-3 text-caption font-bold text-white">
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}
