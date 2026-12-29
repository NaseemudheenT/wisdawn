"use client";

import { publicOrigin } from "@/lib/site";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Captions, Copy, Download, Hand, Lock, LogOut, MessageSquare, Mic, MicOff, MonitorUp, MoreHorizontal, NotebookPen, PenLine, Send, ShieldCheck, Smile, Split, Unlock, Users, Video, VideoOff, VolumeX, X } from "lucide-react";
import { SmartBoard } from "@/components/board/smart-board";
import { readLearner } from "@/lib/learner-store";
import { currentAccountId, ensureAccounts } from "@/lib/accounts";
import { QrScanner, handleFromPass } from "@/components/ui/qr-scanner";
import QRCode from "qrcode";
import { chosenOutput } from "@/lib/audio-devices";
import { cleanRoom, LiveSession, MAX_PEOPLE, newRoomCode, validRoom, type LiveState, type PeerView, REACTIONS } from "@/lib/live-room";
import { useToast } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";
import { clearActivity, islandNotice, setActivity } from "@/lib/live-activity";
import { Glyph } from "@/components/ui/glyph";

type Params = { room: string; title: string; host: boolean; local: boolean };

/** The live classroom: a lobby to check your camera, a waiting room, then the class itself. */
export function LiveClass() {
  const [session, setSession] = useState<LiveSession | null>(null);
  const [params, setParams] = useState<Params>({ room: "", title: "", host: false, local: false });
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = { room: cleanRoom(q.get("room") ?? ""), title: (q.get("name") ?? "").slice(0, 80), host: q.get("host") === "1", local: q.get("via") === "local" };
    // Everyone joins as their Wisdawn ID, the same one printed on their ID card.
    const me = ensureAccounts().find((a) => a.id === currentAccountId());
    const x = new LiveSession(readLearner()?.profile?.name ?? "", p.local, me?.handle);
    // Calling a friend from WisTalk: they come straight in when they answer.
    const calling = (q.get("with") ?? "").slice(0, 48);
    if (p.host && calling) x.expect(calling);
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
  const [scan, setScan] = useState(false);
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
              <button type="button" disabled={busy} onClick={() => setScan(true)} className="h-11 rounded-xl bg-subtle text-small font-bold disabled:opacity-60">
                Scan the class code
              </button>
            </form>
            {scan ? (
              <QrScanner
                title="Scan the class code"
                hint="Point the camera at the code on the host's screen."
                onClose={() => setScan(false)}
                onResult={(text) => {
                  setScan(false);
                  let code = "";
                  try {
                    code = cleanRoom(new URL(text).searchParams.get("room") ?? "");
                  } catch {
                    code = cleanRoom(text);
                  }
                  if (validRoom(code)) {
                    setRoom(code);
                    go(code, false);
                  }
                }}
              />
            ) : null}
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
  const [panel, setPanel] = useState<null | "chat" | "people" | "notes" | "poll">(null);
  const [board, setBoard] = useState(false);
  const [reactOpen, setReactOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [capOn, setCapOn] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [scanId, setScanId] = useState(false);
  const [now, setNow] = useState(0);
  const recorder = useRef<{ rec: MediaRecorder; streams: MediaStream[]; ctx: AudioContext } | null>(null);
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
  // clock for reactions, captions and breakout timers
  useEffect(() => {
    const i = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(i);
  }, []);
  // back from a breakout room when time is up
  useEffect(() => {
    if (st.breakout && now > st.breakout.until) void session.returnFromBreakout();
  }, [now, st.breakout, session]);
  // live captions from my microphone
  useEffect(() => {
    if (!capOn) return;
    const C = (window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SpeechRec }).webkitSpeechRecognition;
    if (!C) {
      toast({ title: "Live captions need Chrome or Edge", tone: "warn" });
      const t = window.setTimeout(() => setCapOn(false), 0);
      return () => window.clearTimeout(t);
    }
    let stop = false;
    let r: SpeechRec | null = null;
    const run = () => {
      if (stop) return;
      r = new C();
      r.continuous = true;
      r.interimResults = true;
      r.lang = navigator.language || "en-GB";
      r.onresult = (e) => {
        const res = e.results[e.results.length - 1];
        session.caption(res[0].transcript, res.isFinal);
      };
      r.onend = () => !stop && window.setTimeout(run, 300);
      try {
        r.start();
      } catch {}
    };
    run();
    return () => {
      stop = true;
      r?.abort();
    };
  }, [capOn, session, toast]);
  const startRecording = async () => {
    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true } as DisplayMediaStreamOptions);
      const ctx = new AudioContext();
      const dest = ctx.createMediaStreamDestination();
      const add = (ms: MediaStream) => ms.getAudioTracks().length && ctx.createMediaStreamSource(new MediaStream(ms.getAudioTracks())).connect(dest);
      add(screen);
      if (st.local) add(st.local);
      st.peers.forEach((p) => add(p.stream));
      const mix = new MediaStream([...screen.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const type = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
      const rec = new MediaRecorder(mix, type ? { mimeType: type } : undefined);
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
      rec.onstop = () => {
        const url = URL.createObjectURL(new Blob(parts, { type: "video/webm" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = `${title || "Live class"} recording.webm`.replace(/[^\p{L}\p{N} ._-]/gu, "");
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      };
      screen.getVideoTracks()[0].onended = () => stopRecording();
      rec.start(1000);
      recorder.current = { rec, streams: [screen], ctx };
      session.setRecording(true);
    } catch {
      toast({ title: "Recording didn't start", body: "Choose this tab in the screen picker to record the class.", tone: "warn" });
    }
  };
  const stopRecording = () => {
    const r = recorder.current;
    if (!r) return;
    recorder.current = null;
    if (r.rec.state !== "inactive") r.rec.stop();
    r.streams.forEach((x) => x.getTracks().forEach((t) => t.stop()));
    void r.ctx.close();
    session.setRecording(false);
  };
  const exportAttendance = () => {
    const rows = [["Name", "Joined", "Left"], ...st.attendance.map((a) => [a.name, new Date(a.joined).toLocaleString(), a.left ? new Date(a.left).toLocaleString() : "still in class"])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${title || "Live class"} attendance.csv`.replace(/[^\p{L}\p{N} ._-]/gu, "");
    a.click();
  };
  const canMic = st.me.host || st.perms.unmute || st.me.mic;
  const canShareNow = st.me.host || st.perms.share;
  const freshReactions = st.reactions.filter((r) => now - r.at < 3200);
  const liveCaps = Object.entries(st.captions).filter(([, c]) => now - c.at < 5000);
  const nameOf = (id: string) => (id === st.me.id ? "You" : (st.peers.find((p) => p.id === id)?.name ?? "Someone"));
  const openPanel = (p: "chat" | "people" | "notes" | "poll") => {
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
        <button type="button" onClick={() => setShowCode(true)} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 px-3 text-small font-bold">
          Class code
        </button>
        {st.me.host ? (
          <button type="button" onClick={() => setScanId(true)} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 px-3 text-small font-bold">
            <ShieldCheck className="size-4" aria-hidden /> Scan ID card
          </button>
        ) : null}
        <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 px-3 text-small font-bold">
          <Users className="size-4" aria-hidden /> {tiles.length}
        </span>
        {st.recording ? <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#e5484d] px-3 text-small font-bold" role="status">● Recording</span> : null}
        {st.locked ? <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 px-3 text-small font-bold"><Lock className="size-3.5" aria-hidden /> Locked</span> : null}
      </header>

      {showCode ? <ClassCode room={st.room} onClose={() => setShowCode(false)} /> : null}
      {scanId ? (
        <QrScanner
          title="Scan a Wisdawn ID card"
          hint="Ask the person to open their Wisdawn account card (Profile, then Account card) and show you the code."
          onClose={() => setScanId(false)}
          onResult={(text) => {
            setScanId(false);
            const wid = handleFromPass(text);
            if (!wid) return toast({ title: "That isn't a Wisdawn ID card", tone: "warn" });
            const name = session.admitById(wid);
            toast({ title: name ? `${name} (${wid}) is in` : `${wid} will be let in when they knock`, tone: "ok" });
          }}
        />
      ) : null}

      {st.breakout ? (
        <div className="glass flex flex-wrap items-center gap-2 rounded-xl p-3" role="status">
          <Split className="size-5 text-ink" aria-hidden />
          <p className="min-w-0 flex-1 font-bold">Breakout room · back to the class in {Math.max(0, Math.ceil((st.breakout.until - now) / 60000))} min</p>
          <button type="button" onClick={() => void session.returnFromBreakout()} className="h-9 rounded-full bg-brand px-4 text-small font-bold text-white">Return now</button>
        </div>
      ) : null}
      {st.poll && !st.me.host && !st.poll.closed && st.poll.mine === undefined && panel !== "poll" ? (
        <button type="button" onClick={() => setPanel("poll")} className="glass flex items-center gap-2 rounded-xl p-3 text-left font-bold">
          <BarChart3 className="size-5 text-ink" aria-hidden /> Poll: {st.poll.q} <span className="ml-auto text-small text-ink">Vote</span>
        </button>
      ) : null}
      <AnimatePresence>
        {st.me.host && st.knocks.length ? (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass grid gap-2 rounded-xl p-3" role="status">
            {st.knocks.map((k) => (
              <div key={k.id} className="flex flex-wrap items-center gap-2">
                <Avatar name={k.name} />
                <p className="min-w-0 flex-1 font-bold">
                  {k.name} wants to join
                  <span className="block text-caption font-semibold text-fg-2">{k.wid ? `Wisdawn ID ${k.wid}` : "No Wisdawn ID"}</span>
                </p>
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
            <p className="text-caption font-semibold text-fg-3">To be sure who it is, ask them to show their Wisdawn ID card and scan it with “Scan ID card”.</p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={cn("grid gap-3", panel && "lg:grid-cols-[minmax(0,1fr)_340px]")}>
        <div className="grid min-w-0 gap-3">
          {spotlight ? (
            <>
              <div className="relative overflow-hidden rounded-2xl">
                {board ? (
                  <div className="rounded-2xl bg-elevated p-2"><SmartBoard doc={st.board} dispatch={(op) => session.boardOp(op)} readOnly={!session.canDraw()} title={title || "Class board"} /></div>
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
          <div className="pointer-events-none relative h-0">
            <AnimatePresence>
              {freshReactions.map((r, i) => (
                <motion.span key={r.id} initial={{ opacity: 0, y: 0, scale: 0.6 }} animate={{ opacity: 1, y: -160, scale: 1.2 }} exit={{ opacity: 0 }} transition={{ duration: 2.6, ease: "easeOut" }} className="absolute bottom-0 text-[38px]" style={{ left: `${12 + ((i * 17) % 76)}%` }} aria-hidden>
                  {r.e}
                  <span className="block text-center text-[11px] font-bold text-white drop-shadow">{nameOf(r.from)}</span>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          {liveCaps.length ? (
            <div className="grid gap-1 rounded-2xl bg-black/75 px-4 py-3 text-white" aria-live="polite">
              {liveCaps.slice(-3).map(([id, c]) => (
                <p key={id} className="text-small font-semibold">
                  <b className="text-[#8fe3b5]">{nameOf(id)}:</b> {c.text}
                </p>
              ))}
            </div>
          ) : null}
          {tiles.length === 1 ? (
            <p className="text-center text-small font-semibold text-fg-2">
              You&apos;re the only one here. Share the room code <b>{st.room}</b> with your class.
            </p>
          ) : null}
        </div>
        <AnimatePresence>
          {panel ? (
            <motion.aside key={panel} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} className="glass flex max-h-[70vh] min-h-80 flex-col rounded-xl bg-surface/95">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <h2 className="font-display text-h3 font-[650]">{panel === "chat" ? "Class chat" : panel === "notes" ? "Shared notes" : panel === "poll" ? "Poll" : `People (${tiles.length})`}</h2>
                <button type="button" aria-label="Close panel" onClick={() => setPanel(null)} className="grid size-9 place-items-center rounded-full hover:bg-subtle">
                  <X className="size-4" aria-hidden />
                </button>
              </div>
              {panel === "chat" ? (
                <Chat session={session} st={st} />
              ) : panel === "notes" ? (
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <textarea value={st.notes.text} onChange={(e) => session.setNotes(e.target.value)} placeholder="Notes everyone in the class can write in" aria-label="Shared notes" className="min-h-60 flex-1 rounded-xl border-2 border-line bg-elevated p-3 text-small font-semibold outline-none focus:border-ink" />
                  <p className="text-caption text-fg-3">{st.notes.by ? `Last edit: ${st.notes.by}` : "Saved for everyone in this class until it ends."}</p>
                </div>
              ) : panel === "poll" ? (
                <PollPanel session={session} st={st} />
              ) : (
                <People session={session} st={st} tiles={tiles} onExport={exportAttendance} />
              )}
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>

      <nav aria-label="Class controls" className="sticky bottom-[calc(12px+env(safe-area-inset-bottom))] z-10 mx-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full bg-[#13241c]/92 p-2 shadow-xl backdrop-blur">
        <Round dark on={st.me.mic} onClick={() => (canMic ? void session.setMic(!st.me.mic) : toast({ title: "The host has turned off unmuting", tone: "info" }))} label={st.me.mic ? "Mute" : canMic ? "Unmute" : "Unmuting is off"} icon={st.me.mic ? Mic : MicOff} />
        <Round dark on={st.me.cam} onClick={() => void session.setCamera(!st.me.cam)} label={st.me.cam ? "Stop video" : "Start video"} icon={st.me.cam ? Video : VideoOff} />
        {canShare && canShareNow ? <Round dark on={st.me.screen} toggle onClick={() => void session.setScreen(!st.me.screen)} label={st.me.screen ? "Stop sharing" : "Share screen"} icon={MonitorUp} /> : null}
        <Round dark on={st.me.hand} toggle onClick={() => session.setHand(!st.me.hand)} label={st.me.hand ? "Lower hand" : "Raise hand"} icon={Hand} />
        <Round dark on={board} toggle onClick={() => setBoard(!board)} label={board ? "Close whiteboard" : "Whiteboard"} icon={PenLine} />
        <Round dark on={panel === "chat"} toggle onClick={() => openPanel("chat")} label="Chat" icon={MessageSquare} badge={unread} />
        <Round dark on={panel === "people"} toggle onClick={() => openPanel("people")} label="People" icon={Users} />
        <span className="relative">
          <Round dark on={reactOpen} toggle onClick={() => setReactOpen(!reactOpen)} label="Reactions" icon={Smile} />
          {reactOpen ? (
            <span className="absolute bottom-14 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-[#13241c] p-1.5 shadow-xl">
              {REACTIONS.map((e) => (
                <button key={e} type="button" aria-label={`React ${e}`} onClick={() => (session.react(e), setReactOpen(false))} className="grid size-10 place-items-center rounded-full text-white hover:bg-white/15">
                  <Glyph e={e} size={20} />
                </button>
              ))}
            </span>
          ) : null}
        </span>
        <Round dark on={capOn} toggle onClick={() => setCapOn(!capOn)} label={capOn ? "Stop my captions" : "Live captions"} icon={Captions} />
        <span className="relative">
          <Round dark on={moreOpen} toggle onClick={() => setMoreOpen(!moreOpen)} label="More" icon={MoreHorizontal} />
          {moreOpen ? (
            <span className="absolute bottom-14 right-0 grid w-60 gap-1 rounded-2xl bg-[#13241c] p-2 text-white shadow-xl">
              <button type="button" onClick={() => (openPanel("notes"), setMoreOpen(false))} className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-small font-bold hover:bg-white/10"><NotebookPen className="size-4" aria-hidden /> Shared notes</button>
              <button type="button" onClick={() => (openPanel("poll"), setMoreOpen(false))} className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-small font-bold hover:bg-white/10"><BarChart3 className="size-4" aria-hidden /> {st.me.host ? "Polls" : "Poll"}</button>
              {st.me.host ? (
                <>
                  <button type="button" onClick={() => (st.recording ? stopRecording() : void startRecording(), setMoreOpen(false))} className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-small font-bold hover:bg-white/10">● {st.recording ? "Stop recording" : "Record (everyone is told)"}</button>
                  <button type="button" onClick={() => (session.setLocked(!st.locked), setMoreOpen(false))} className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-small font-bold hover:bg-white/10">{st.locked ? <Unlock className="size-4" aria-hidden /> : <Lock className="size-4" aria-hidden />} {st.locked ? "Unlock the room" : "Lock the room"}</button>
                  <BreakoutMenu session={session} st={st} onDone={() => setMoreOpen(false)} />
                </>
              ) : null}
            </span>
          ) : null}
        </span>
        <button type="button" onClick={() => session.leave()} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#e5484d] px-5 font-bold text-white">
          <LogOut className="size-5" aria-hidden /> Leave
        </button>
      </nav>
      {st.mediaError ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{st.mediaError}</p> : null}
    </div>
  );
}

function People({ session, st, tiles, onExport }: { session: LiveSession; st: LiveState; tiles: PeerView[]; onExport: () => void }) {
  const perm = (k: "draw" | "unmute" | "share" | "chat", label: string) => (
    <label className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-small font-semibold">
      {label}
      <input type="checkbox" checked={st.perms[k]} onChange={(e) => session.setPerms({ [k]: e.target.checked })} className="size-5 accent-[var(--color-ink)]" />
    </label>
  );
  return (
    <div className="flex-1 overflow-y-auto p-3">
      {st.me.host ? (
        <details className="mb-2 rounded-xl bg-subtle/60 p-1">
          <summary className="cursor-pointer px-2 py-1.5 text-small font-bold">What students can do</summary>
          {perm("unmute", "Unmute themselves")}
          {perm("share", "Share their screen")}
          {perm("draw", "Write on the board")}
          {perm("chat", "Send chat messages")}
        </details>
      ) : null}
      {st.me.host && st.attendance.length ? (
        <button type="button" onClick={onExport} className="mb-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-subtle text-small font-bold">
          <Download className="size-4" aria-hidden /> Attendance ({new Set(st.attendance.map((a) => a.id)).size}) as a spreadsheet
        </button>
      ) : null}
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
      {!st.me.host && !st.perms.chat ? <p className="border-t border-line p-3 text-small font-semibold text-fg-3">The host has paused chat.</p> : (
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
      )}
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
    <div className={cn("holo-tile relative aspect-video overflow-hidden rounded-2xl ring-2 transition-shadow", speaking ? "is-speaking ring-[#5ff2ff]" : "ring-transparent", big && "min-h-[38vh]")}>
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

type SpeechRec = { start: () => void; abort: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null; onend: (() => void) | null };

function PollPanel({ session, st }: { session: LiveSession; st: LiveState }) {
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState(["", ""]);
  const p = st.poll;
  const total = p ? p.counts.reduce((a, b) => a + b, 0) : 0;
  return (
    <div className="flex-1 overflow-y-auto p-3">
      {p ? (
        <div className="grid gap-2">
          <p className="font-display text-h3 font-[700]">{p.q}</p>
          {p.options.map((o, i) => {
            const pct = total ? Math.round((p.counts[i] / total) * 100) : 0;
            const showResults = st.me.host || p.mine !== undefined || p.closed;
            return (
              <button key={i} type="button" disabled={p.closed || p.mine !== undefined} onClick={() => session.vote(i)} className={cn("relative overflow-hidden rounded-xl border-2 px-3 py-2.5 text-left font-bold", p.mine === i ? "border-ink" : "border-line")}>
                {showResults ? <span className="absolute inset-y-0 left-0 bg-ink-soft" style={{ width: `${pct}%` }} aria-hidden /> : null}
                <span className="relative flex justify-between gap-2">
                  {o}
                  {showResults ? <span className="tabular-nums">{pct}%</span> : null}
                </span>
              </button>
            );
          })}
          <p className="text-caption text-fg-3">{total} vote{total === 1 ? "" : "s"}{p.closed ? " · closed" : ""}</p>
          {st.me.host ? (
            <div className="flex gap-2">
              {!p.closed ? <button type="button" onClick={() => session.closePoll()} className="h-9 rounded-full bg-subtle px-4 text-small font-bold">End poll</button> : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {st.me.host && (!p || p.closed) ? (
        <form
          className="mt-4 grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const o = opts.map((x) => x.trim()).filter(Boolean);
            if (q.trim() && o.length >= 2) session.startPoll(q.trim(), o);
          }}
        >
          <p className="font-bold">New poll</p>
          <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} placeholder="Question" aria-label="Poll question" className="h-10 rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink" />
          {opts.map((o, i) => (
            <input key={i} value={o} onChange={(e) => setOpts(opts.map((x, k) => (k === i ? e.target.value : x)))} maxLength={80} placeholder={`Option ${i + 1}`} aria-label={`Option ${i + 1}`} className="h-10 rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink" />
          ))}
          {opts.length < 4 ? <button type="button" onClick={() => setOpts([...opts, ""])} className="h-9 justify-self-start rounded-full bg-subtle px-3 text-small font-bold">Add option</button> : null}
          <button className="h-10 rounded-xl bg-brand font-bold text-white">Start poll</button>
        </form>
      ) : !p ? (
        <p className="text-small text-fg-2">No poll right now. The host can start one.</p>
      ) : null}
    </div>
  );
}

function BreakoutMenu({ session, st, onDone }: { session: LiveSession; st: LiveState; onDone: () => void }) {
  const [rooms, setRooms] = useState(2);
  const [mins, setMins] = useState(5);
  if (!st.peers.length) return <p className="px-3 py-2 text-caption text-white/60">Breakout rooms open when others join.</p>;
  return (
    <div className="grid gap-1.5 rounded-xl bg-white/6 p-2">
      <p className="flex items-center gap-2 text-small font-bold"><Split className="size-4" aria-hidden /> Breakout rooms</p>
      <div className="flex gap-1.5">
        <select value={rooms} onChange={(e) => setRooms(Number(e.target.value))} aria-label="Number of rooms" className="h-8 flex-1 rounded-lg bg-white/10 px-1 text-caption font-bold">
          {[2, 3].map((n) => <option key={n} value={n} className="text-black">{n} rooms</option>)}
        </select>
        <select value={mins} onChange={(e) => setMins(Number(e.target.value))} aria-label="Minutes" className="h-8 flex-1 rounded-lg bg-white/10 px-1 text-caption font-bold">
          {[3, 5, 10, 15].map((n) => <option key={n} value={n} className="text-black">{n} min</option>)}
        </select>
      </div>
      <button type="button" onClick={() => (session.breakout(rooms, mins), onDone())} className="h-8 rounded-lg bg-white text-caption font-bold text-[#13241c]">Open rooms</button>
      <button type="button" onClick={() => (session.endBreakouts(), onDone())} className="h-8 rounded-lg bg-white/10 text-caption font-bold">Call everyone back</button>
    </div>
  );
}

/** The class code as a QR code to scan from another device, with the code in large letters underneath. */
function ClassCode({ room, onClose }: { room: string; onClose: () => void }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    const link = `${publicOrigin()}/live?room=${room}`;
    void QRCode.toString(link, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#14123d", light: "#ffffff" } }).then(setSvg);
  }, [room]);
  return (
    <div role="dialog" aria-modal="true" aria-label="Class code" className="fixed inset-0 z-[110] grid place-items-center bg-black/50 p-4 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass grid w-full max-w-sm justify-items-center gap-3 rounded-[28px] p-6 text-center">
        <h2 className="font-display text-h3 font-[700]">Join this class</h2>
        <div className="w-60 overflow-hidden rounded-2xl bg-white p-3" dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="font-display text-h2 font-[700] tracking-[0.25em]">{room}</p>
        <p className="text-small font-semibold text-fg-2">Scan with Wisdawn (Live, then “Scan the class code”) or any camera. Everyone joins with their Wisdawn ID, and you let them in.</p>
        <button type="button" onClick={onClose} className="h-11 w-full rounded-full bg-brand font-bold text-white">
          Done
        </button>
      </div>
    </div>
  );
}

