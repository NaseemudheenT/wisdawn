"use client";

import { cloud, cloudConfigured } from "./cloud";
import { applyOp, emptyDoc, type BoardDoc, type BoardOp } from "./board/doc";

/**
 * Live classes: video, voice, screen sharing, chat, raised hands and a shared whiteboard, peer to peer (WebRTC).
 *
 * How people find each other: every room is a channel on the Wisdawn cloud's realtime service (Supabase Realtime
 * broadcast). Messages carry only connection offers, chat and whiteboard strokes; the video itself goes directly
 * between the devices. Each person connects to each other person (a "mesh"), which works well up to about six
 * people. Without a relay (TURN) server some strict networks cannot connect; the room says so when it happens.
 *
 * Safety: a room is only as private as its code. Joiners wait outside until the host lets them in. Host requests
 * (mute, remove) are honoured by every Wisdawn app; there is no recording and nothing is stored after the class.
 */

export const MAX_PEOPLE = 6;
let ICE: RTCIceServer[] = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
let iceLoaded: Promise<void> | null = null;
/** Fetches the network servers (and a TURN relay when the owner has set one up) before anyone connects. */
export function loadIceServers() {
  iceLoaded ??= fetch("/api/ice", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<{ iceServers?: RTCIceServer[] }>) : null))
    .then((j) => {
      if (j?.iceServers?.length) ICE = j.iceServers;
    })
    .catch(() => {});
  return iceLoaded;
}
const ROOM_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newRoomCode() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(b, (x) => ROOM_CHARS[x % ROOM_CHARS.length]).join("");
}
export const cleanRoom = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
export const validRoom = (s: string) => /^[A-Z0-9]{6,12}$/.test(s);
/** A room code for reading aloud and typing: groups of four, e.g. K7QM-2XPA. Typing it back works with or without the dash. */
export const formatRoom = (s: string) => cleanRoom(s).replace(/(.{4})(?=.)/g, "$1-");

export type Perms = { draw: boolean; unmute: boolean; share: boolean; chat: boolean };
export type Poll = { id: string; q: string; options: string[]; counts: number[]; closed: boolean; mine?: number };
export type Reaction = { id: string; from: string; e: string; at: number };
export const REACTIONS = ["👍", "👏", "❤️", "😂", "🎉", "🤔"];
type Who = { from: string; name: string; host: boolean; wid?: string };
type Flags = { mic: boolean; cam: boolean; screen: boolean; hand: boolean };
export type Sig =
  | ({ t: "knock" } & Who)
  | { t: "admit" | "deny" | "full" | "remove"; from: string; to: string }
  | ({ t: "ready" } & Who)
  | ({ t: "offer"; to: string; sdp: string } & Who & Flags)
  | ({ t: "answer"; from: string; to: string; sdp: string } & Flags)
  | ({ t: "state" } & { from: string } & Flags)
  | { t: "chat"; from: string; name: string; text: string; at: number; id: string }
  | { t: "bop"; from: string; op: BoardOp }
  | { t: "board"; from: string; to: string; doc: BoardDoc }
  | { t: "perms"; from: string; to: string; perms: Perms; locked: boolean; recording: boolean; notes: string }
  | { t: "react"; from: string; e: string }
  | { t: "poll"; from: string; poll: Omit<Poll, "mine"> }
  | { t: "vote"; from: string; id: string; choice: number }
  | { t: "cap"; from: string; text: string; final: boolean }
  | { t: "notes"; from: string; text: string; at: number }
  | { t: "rec"; from: string; on: boolean }
  | { t: "breakout"; from: string; to: string; room: string; until: number }
  | { t: "return"; from: string }
  | { t: "mute"; from: string; to: string }
  | { t: "bye"; from: string };

export type PeerView = { id: string; name: string; host: boolean; conn: RTCPeerConnectionState; stream: MediaStream } & Flags;
export type ChatLine = { id: string; from: string; name: string; text: string; at: number; mine: boolean };
export type LiveState = {
  phase: "lobby" | "connecting" | "waiting" | "in" | "denied" | "removed" | "full" | "left" | "error";
  error: string;
  room: string;
  me: { id: string; name: string; host: boolean } & Flags;
  local: MediaStream | null;
  peers: PeerView[];
  knocks: { id: string; name: string; wid?: string }[];
  chat: ChatLine[];
  board: BoardDoc;
  perms: Perms;
  locked: boolean;
  recording: boolean;
  poll: Poll | null;
  reactions: Reaction[];
  captions: Record<string, { text: string; at: number }>;
  notes: { text: string; at: number; by: string };
  attendance: { id: string; name: string; joined: number; left?: number }[];
  breakout: { main: string; room: string; until: number } | null;
  notice: { id: number; text: string } | null;
  mediaError: string;
};

type Transport = { send: (m: Sig) => void; close: () => void };
type Entry = { pc: RTCPeerConnection; stream: MediaStream; info: Omit<PeerView, "stream"> };

function gathered(pc: RTCPeerConnection) {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise<void>((res) => {
    const t = window.setTimeout(res, 2500);
    pc.addEventListener("icegatheringstatechange", () => {
      if (pc.iceGatheringState === "complete") {
        window.clearTimeout(t);
        res();
      }
    });
  });
}

function openTransport(room: string, local: boolean, onMsg: (m: Sig) => void, onReady: (ok: boolean) => void): Transport {
  if (local || !cloudConfigured) {
    // Same-device rooms (tabs of one browser): used for testing and when the cloud is not set up.
    const bc = new BroadcastChannel(`wisdawn-live-${room}`);
    bc.onmessage = (e) => onMsg(e.data as Sig);
    window.setTimeout(() => onReady(true), 0);
    return { send: (m) => bc.postMessage(m), close: () => bc.close() };
  }
  const c = cloud()!;
  const ch = c.channel(`live:${room}`, { config: { broadcast: { self: false, ack: false } } });
  ch.on("broadcast", { event: "sig" }, ({ payload }) => onMsg(payload as Sig));
  ch.subscribe((status) => {
    if (status === "SUBSCRIBED") onReady(true);
    else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") onReady(false);
  });
  return {
    send: (m) => void ch.send({ type: "broadcast", event: "sig", payload: m }),
    close: () => void c.removeChannel(ch),
  };
}

export class LiveSession {
  private t: Transport | null = null;
  private pcs = new Map<string, Entry>();
  private listeners = new Set<() => void>();
  private cam: MediaStreamTrack | null = null;
  private mic: MediaStreamTrack | null = null;
  private screenTrack: MediaStreamTrack | null = null;
  private knockTimer = 0;
  private noticeSeq = 0;
  private localMode: boolean;
  state: LiveState;

  /** The joiner's Wisdawn ID (from their ID card), sent with every knock so the host knows who is asking. */
  private wid?: string;
  /** Wisdawn IDs the host has already checked by scanning their card: let in as soon as they knock. */
  private trusted = new Set<string>();

  constructor(name: string, localMode = false, wid?: string) {
    this.wid = wid;
    this.localMode = localMode;
    this.state = {
      phase: "lobby",
      error: "",
      room: "",
      me: { id: crypto.randomUUID(), name, host: false, mic: false, cam: false, screen: false, hand: false },
      local: null,
      peers: [],
      knocks: [],
      chat: [],
      board: emptyDoc(),
      perms: { draw: false, unmute: true, share: false, chat: true },
      locked: false,
      recording: false,
      poll: null,
      reactions: [],
      captions: {},
      notes: { text: "", at: 0, by: "" },
      attendance: [],
      breakout: null,
      notice: null,
      mediaError: "",
    };
  }

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  get = () => this.state;
  private set(p: Partial<LiveState>) {
    this.state = { ...this.state, ...p };
    this.listeners.forEach((l) => l());
  }
  private setMe(p: Partial<LiveState["me"]>) {
    this.set({ me: { ...this.state.me, ...p } });
  }
  private notify(text: string) {
    this.noticeSeq += 1;
    this.set({ notice: { id: this.noticeSeq, text } });
  }
  private refresh() {
    this.set({ peers: [...this.pcs.values()].map((e) => ({ ...e.info, stream: e.stream })) });
  }
  private send(m: Sig) {
    this.t?.send(m);
  }
  private flags(): Flags {
    const { mic, cam, screen, hand } = this.state.me;
    return { mic, cam, screen, hand };
  }
  private shareState() {
    this.send({ t: "state", from: this.state.me.id, ...this.flags() });
  }
  private localPreview() {
    const tracks = [this.screenTrack ?? this.cam, this.mic].filter(Boolean) as MediaStreamTrack[];
    this.set({ local: tracks.length ? new MediaStream(tracks) : null });
  }
  private videoTrack() {
    return this.screenTrack ?? (this.state.me.cam ? this.cam : null);
  }
  private async swap(kind: "audio" | "video", track: MediaStreamTrack | null) {
    for (const e of this.pcs.values()) {
      const tr = e.pc.getTransceivers().find((x) => x.receiver.track.kind === kind);
      try {
        await tr?.sender.replaceTrack(track);
      } catch {
        /* a closed connection */
      }
    }
  }

  // ---------- your camera, microphone and screen ----------
  async setCamera(on: boolean) {
    if (on && !this.cam) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 540 }, facingMode: "user" } });
        this.cam = s.getVideoTracks()[0] ?? null;
        this.set({ mediaError: "" });
      } catch {
        this.set({ mediaError: "Wisdawn can't use your camera. Allow it in your browser's site settings, or join with voice only." });
        return;
      }
    }
    if (!on && this.cam) {
      this.cam.stop();
      this.cam = null;
    }
    this.setMe({ cam: on && Boolean(this.cam) });
    this.localPreview();
    if (!this.screenTrack) await this.swap("video", this.videoTrack());
    this.shareState();
  }
  async setMic(on: boolean) {
    if (on && !this.mic) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        this.mic = s.getAudioTracks()[0] ?? null;
        await this.swap("audio", this.mic);
        this.set({ mediaError: "" });
        this.localPreview();
      } catch {
        this.set({ mediaError: "Wisdawn can't use your microphone. Allow it in your browser's site settings." });
        return;
      }
    }
    if (this.mic) this.mic.enabled = on;
    this.setMe({ mic: on && Boolean(this.mic) });
    this.shareState();
  }
  async setScreen(on: boolean) {
    if (on) {
      try {
        const s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
        this.screenTrack = s.getVideoTracks()[0] ?? null;
        if (this.screenTrack) this.screenTrack.onended = () => void this.setScreen(false);
      } catch {
        return; // the person cancelled the picker
      }
    } else if (this.screenTrack) {
      this.screenTrack.onended = null;
      this.screenTrack.stop();
      this.screenTrack = null;
    }
    this.setMe({ screen: Boolean(this.screenTrack) });
    this.localPreview();
    await this.swap("video", this.videoTrack());
    this.shareState();
  }
  setHand(up: boolean) {
    this.setMe({ hand: up });
    this.shareState();
  }
  rename(name: string) {
    this.setMe({ name: name.slice(0, 40) });
  }

  // ---------- joining and leaving ----------
  join(room: string, host: boolean) {
    this.setMe({ host });
    this.set({ room, phase: "connecting", error: "" });
    void loadIceServers();
    this.t = openTransport(room, this.localMode, (m) => void this.onMsg(m), (ok) => {
      if (!ok) {
        this.set({ phase: "error", error: "Wisdawn couldn't reach the live service. Check your connection and try again." });
        return;
      }
      if (this.state.phase !== "connecting") return;
      if (host) this.enter();
      else {
        this.set({ phase: "waiting" });
        const knock = () => this.send({ t: "knock", from: this.state.me.id, name: this.state.me.name, host: false, wid: this.wid });
        knock();
        this.knockTimer = window.setInterval(knock, 4000);
      }
    });
  }
  private enter() {
    window.clearInterval(this.knockTimer);
    this.set({ phase: "in" });
    if (this.state.me.host && !this.state.breakout) this.markJoin(this.state.me.id, `${this.state.me.name || "Host"} (host)`);
    this.send({ t: "ready", from: this.state.me.id, name: this.state.me.name, host: this.state.me.host });
  }
  leave(phase: LiveState["phase"] = "left") {
    window.clearInterval(this.knockTimer);
    if (this.t) this.send({ t: "bye", from: this.state.me.id });
    for (const e of this.pcs.values()) e.pc.close();
    this.pcs.clear();
    this.cam?.stop();
    this.mic?.stop();
    this.screenTrack?.stop();
    this.cam = this.mic = this.screenTrack = null;
    this.t?.close();
    this.t = null;
    this.set({ phase, peers: [], knocks: [], local: null, me: { ...this.state.me, mic: false, cam: false, screen: false, hand: false } });
  }

  // ---------- host tools ----------
  /**
   * The host scanned someone's Wisdawn ID card: let them in now if they are knocking, or the moment they knock.
   * Returns the name of whoever was let in straight away, if anyone.
   */
  /** A one-to-one call: the friend being called is let in the moment they answer, with no knock to approve. */
  expect(wid: string) {
    if (wid) this.trusted.add(wid);
  }

  admitById(wid: string): string | null {
    this.trusted.add(wid);
    const k = this.state.knocks.find((x) => x.wid === wid);
    if (!k) return null;
    this.admit(k.id);
    return k.name;
  }
  admit(id: string) {
    if (this.pcs.size + 1 >= MAX_PEOPLE) {
      this.send({ t: "full", from: this.state.me.id, to: id });
      this.notify(`The room is full (${MAX_PEOPLE} people).`);
    } else this.send({ t: "admit", from: this.state.me.id, to: id });
    this.set({ knocks: this.state.knocks.filter((k) => k.id !== id) });
  }
  deny(id: string) {
    this.send({ t: "deny", from: this.state.me.id, to: id });
    this.set({ knocks: this.state.knocks.filter((k) => k.id !== id) });
  }
  muteOthers(to = "all") {
    this.send({ t: "mute", from: this.state.me.id, to });
  }
  remove(id: string) {
    this.send({ t: "remove", from: this.state.me.id, to: id });
    this.drop(id);
  }

  // ---------- chat and whiteboard ----------
  say(text: string) {
    const clean = text.trim().slice(0, 500);
    if (!clean || (!this.state.me.host && !this.state.perms.chat)) return;
    const line = { id: crypto.randomUUID(), from: this.state.me.id, name: this.state.me.name, text: clean, at: Date.now() };
    this.send({ t: "chat", ...line });
    this.set({ chat: [...this.state.chat, { ...line, mine: true }].slice(-200) });
  }
  canDraw() {
    return this.state.me.host || this.state.perms.draw;
  }
  boardOp(op: BoardOp) {
    if (!this.canDraw()) return;
    this.send({ t: "bop", from: this.state.me.id, op });
    this.set({ board: applyOp(this.state.board, op) });
  }
  react(e: string) {
    const r = { id: crypto.randomUUID(), from: this.state.me.id, e, at: Date.now() };
    this.send({ t: "react", from: r.from, e });
    this.set({ reactions: [...this.state.reactions, r].slice(-24) });
  }
  caption(text: string, final: boolean) {
    this.send({ t: "cap", from: this.state.me.id, text: text.slice(-200), final });
    this.set({ captions: { ...this.state.captions, [this.state.me.id]: { text: text.slice(-200), at: Date.now() } } });
  }
  setNotes(text: string) {
    const at = Date.now();
    this.set({ notes: { text: text.slice(0, 8000), at, by: this.state.me.name } });
    window.clearTimeout(this.notesTimer);
    this.notesTimer = window.setTimeout(() => this.send({ t: "notes", from: this.state.me.id, text: this.state.notes.text, at }), 350);
  }
  private notesTimer = 0;

  // ---------- host: permissions, polls, recording, lock, breakout ----------
  private sharePerms(to = "all") {
    const st = this.state;
    this.send({ t: "perms", from: st.me.id, to, perms: st.perms, locked: st.locked, recording: st.recording, notes: st.notes.text });
  }
  setPerms(p: Partial<Perms>) {
    if (!this.state.me.host) return;
    this.set({ perms: { ...this.state.perms, ...p } });
    this.sharePerms();
  }
  setLocked(locked: boolean) {
    if (!this.state.me.host) return;
    this.set({ locked });
    this.sharePerms();
  }
  setRecording(on: boolean) {
    if (!this.state.me.host) return;
    this.set({ recording: on });
    this.send({ t: "rec", from: this.state.me.id, on });
  }
  startPoll(q: string, options: string[]) {
    if (!this.state.me.host) return;
    const poll: Poll = { id: crypto.randomUUID(), q: q.slice(0, 200), options: options.map((o) => o.slice(0, 80)).slice(0, 4), counts: options.slice(0, 4).map(() => 0), closed: false };
    this.votes = new Map();
    this.set({ poll });
    this.send({ t: "poll", from: this.state.me.id, poll });
  }
  closePoll() {
    const p = this.state.poll;
    if (!p || !this.state.me.host) return;
    const poll = { ...p, closed: true };
    this.set({ poll });
    this.send({ t: "poll", from: this.state.me.id, poll: { id: poll.id, q: poll.q, options: poll.options, counts: poll.counts, closed: true } });
  }
  vote(choice: number) {
    const p = this.state.poll;
    if (!p || p.closed || p.mine !== undefined) return;
    this.set({ poll: { ...p, mine: choice } });
    if (this.state.me.host) this.tally(this.state.me.id, p.id, choice);
    else this.send({ t: "vote", from: this.state.me.id, id: p.id, choice });
  }
  private votes = new Map<string, number>();
  private tally(from: string, id: string, choice: number) {
    const p = this.state.poll;
    if (!p || p.id !== id || p.closed || choice < 0 || choice >= p.options.length) return;
    this.votes.set(from, choice);
    const counts = p.options.map((_, i) => [...this.votes.values()].filter((v) => v === i).length);
    this.set({ poll: { ...p, counts } });
    this.send({ t: "poll", from: this.state.me.id, poll: { id: p.id, q: p.q, options: p.options, counts, closed: false } });
  }
  /** Split the class into small rooms for some minutes; everyone comes back by themselves when time is up. */
  breakout(rooms: number, minutes: number) {
    if (!this.state.me.host || !this.state.peers.length) return;
    const until = Date.now() + minutes * 60000;
    this.expected = new Set(this.state.peers.map((p) => p.id));
    this.state.peers.forEach((p, i) => this.send({ t: "breakout", from: this.state.me.id, to: p.id, room: `${this.state.room}B${(i % rooms) + 1}`, until }));
    this.breakoutRooms = Array.from({ length: rooms }, (_, i) => `${this.state.room}B${i + 1}`);
    this.notify(`${this.state.peers.length} people went to ${rooms} breakout rooms for ${minutes} minutes.`);
  }
  /** Call everyone back from breakout rooms now. */
  endBreakouts() {
    for (const room of this.breakoutRooms) {
      const t = openTransport(room, this.localMode, () => {}, (ok) => {
        if (ok) t.send({ t: "return", from: this.state.me.id });
        window.setTimeout(() => t.close(), 1500);
      });
    }
    this.breakoutRooms = [];
  }
  private expected = new Set<string>();
  private breakoutRooms: string[] = [];
  /** Move this person to another room (breakout and back), keeping who they are. */
  async moveTo(room: string, host: boolean, breakout: LiveState["breakout"]) {
    if (this.t) this.send({ t: "bye", from: this.state.me.id });
    for (const e of this.pcs.values()) e.pc.close();
    this.pcs.clear();
    this.t?.close();
    this.t = null;
    window.clearInterval(this.knockTimer);
    this.set({ peers: [], breakout, captions: {} });
    this.join(room, host);
  }
  /** Back to the main room after a breakout (the host lets returning people straight in). */
  async returnFromBreakout() {
    const b = this.state.breakout;
    if (!b) return;
    await this.moveTo(b.main, false, null);
  }
  private markJoin(id: string, name: string) {
    const list = this.state.attendance;
    if (list.some((a) => a.id === id && !a.left)) return;
    this.set({ attendance: [...list, { id, name, joined: Date.now() }].slice(-300) });
  }
  private markLeft(id: string) {
    this.set({ attendance: this.state.attendance.map((a) => (a.id === id && !a.left ? { ...a, left: Date.now() } : a)) });
  }

  // ---------- connections ----------
  private makePc(id: string, name: string, host: boolean, f?: Partial<Flags>) {
    this.drop(id);
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const e: Entry = { pc, stream: new MediaStream(), info: { id, name, host, conn: "new", mic: true, cam: true, screen: false, hand: false, ...f } };
    pc.ontrack = (ev) => {
      e.stream = new MediaStream([...e.stream.getTracks().filter((t) => t.kind !== ev.track.kind), ev.track]);
      this.refresh();
    };
    pc.onconnectionstatechange = () => {
      e.info = { ...e.info, conn: pc.connectionState };
      if (pc.connectionState === "failed") this.notify(`Couldn't connect to ${name}. Their network may block direct video.`);
      this.refresh();
    };
    this.pcs.set(id, e);
    this.refresh();
    return e;
  }
  private drop(id: string) {
    const e = this.pcs.get(id);
    if (!e) return;
    e.pc.close();
    this.pcs.delete(id);
    this.refresh();
  }
  private async call(id: string, name: string, host: boolean) {
    const e = this.makePc(id, name, host);
    const a = e.pc.addTransceiver("audio", { direction: "sendrecv" });
    const v = e.pc.addTransceiver("video", { direction: "sendrecv" });
    await a.sender.replaceTrack(this.mic);
    await v.sender.replaceTrack(this.videoTrack());
    await e.pc.setLocalDescription(await e.pc.createOffer());
    await gathered(e.pc);
    const { me } = this.state;
    this.send({ t: "offer", from: me.id, to: id, name: me.name, host: me.host, sdp: e.pc.localDescription?.sdp ?? "", ...this.flags() });
  }
  private async answer(m: Extract<Sig, { t: "offer" }>) {
    const e = this.makePc(m.from, m.name, m.host, { mic: m.mic, cam: m.cam, screen: m.screen, hand: m.hand });
    await e.pc.setRemoteDescription({ type: "offer", sdp: m.sdp });
    for (const tr of e.pc.getTransceivers()) {
      tr.direction = "sendrecv";
      await tr.sender.replaceTrack(tr.receiver.track.kind === "audio" ? this.mic : this.videoTrack());
    }
    await e.pc.setLocalDescription(await e.pc.createAnswer());
    await gathered(e.pc);
    this.send({ t: "answer", from: this.state.me.id, to: m.from, sdp: e.pc.localDescription?.sdp ?? "", ...this.flags() });
  }

  private async onMsg(m: Sig) {
    const me = this.state.me;
    if ("to" in m && m.to !== me.id && m.to !== "all") return;
    if (m.from === me.id) return;
    const inRoom = this.state.phase === "in";
    const peer = this.pcs.get(m.from);
    switch (m.t) {
      case "knock":
        if (inRoom && me.host && (this.expected.has(m.from) || (m.wid && this.trusted.has(m.wid)))) {
          this.send({ t: "admit", from: me.id, to: m.from });
          this.set({ knocks: this.state.knocks.filter((k) => k.id !== m.from) });
          break;
        }
        if (inRoom && me.host && this.state.locked) {
          this.send({ t: "deny", from: me.id, to: m.from });
          break;
        }
        if (inRoom && me.host && !this.pcs.has(m.from) && !this.state.knocks.some((k) => k.id === m.from)) {
          this.set({ knocks: [...this.state.knocks, { id: m.from, name: m.name.slice(0, 40) || "Guest", wid: typeof m.wid === "string" ? m.wid.slice(0, 48) : undefined }] });
          this.notify(`${m.name || "Someone"} wants to join`);
        }
        break;
      case "admit":
        if (this.state.phase === "waiting") this.enter();
        break;
      case "deny":
        if (this.state.phase === "waiting") this.leave("denied");
        break;
      case "full":
        if (this.state.phase === "waiting") this.leave("full");
        break;
      case "remove":
        if (inRoom && peer?.info.host) this.leave("removed");
        break;
      case "ready":
        if (!inRoom) break;
        this.set({ knocks: this.state.knocks.filter((k) => k.id !== m.from) });
        this.markJoin(m.from, m.name);
        if (me.host) {
          this.send({ t: "board", from: me.id, to: m.from, doc: this.state.board });
          this.sharePerms(m.from);
          const p = this.state.poll;
          if (p) this.send({ t: "poll", from: me.id, poll: { id: p.id, q: p.q, options: p.options, counts: p.counts, closed: p.closed } });
        }
        await this.call(m.from, m.name, m.host);
        break;
      case "offer":
        if (inRoom) await this.answer(m);
        break;
      case "answer": {
        const e = this.pcs.get(m.from);
        if (e && e.pc.signalingState === "have-local-offer") {
          await e.pc.setRemoteDescription({ type: "answer", sdp: m.sdp });
          e.info = { ...e.info, mic: m.mic, cam: m.cam, screen: m.screen, hand: m.hand };
          this.refresh();
        }
        break;
      }
      case "state":
        if (peer) {
          if (m.hand && !peer.info.hand) this.notify(`${peer.info.name} raised a hand`);
          peer.info = { ...peer.info, mic: m.mic, cam: m.cam, screen: m.screen, hand: m.hand };
          this.refresh();
        }
        break;
      case "chat":
        if (inRoom) this.set({ chat: [...this.state.chat, { id: m.id, from: m.from, name: m.name, text: String(m.text).slice(0, 500), at: m.at, mine: false }].slice(-200) });
        break;
      case "bop":
        if (inRoom) this.set({ board: applyOp(this.state.board, m.op) });
        break;
      case "board":
        if (inRoom) this.set({ board: applyOp(emptyDoc(), { t: "load", doc: m.doc }) });
        break;
      case "perms":
        if (inRoom && peer?.info.host) {
          const st = this.state;
          this.set({ perms: m.perms, locked: m.locked, recording: m.recording, notes: m.notes && !st.notes.text ? { text: m.notes, at: Date.now(), by: peer.info.name } : st.notes });
          if (!m.perms.unmute && st.me.mic) await this.setMic(false);
          if (m.recording && !st.recording) this.notify(`${peer.info.name} is recording this class`);
        }
        break;
      case "react":
        if (inRoom) this.set({ reactions: [...this.state.reactions, { id: crypto.randomUUID(), from: m.from, e: String(m.e).slice(0, 4), at: Date.now() }].slice(-24) });
        break;
      case "poll":
        if (inRoom && peer?.info.host) {
          const old = this.state.poll;
          this.set({ poll: { ...m.poll, mine: old && old.id === m.poll.id ? old.mine : undefined } });
        }
        break;
      case "vote":
        if (inRoom && me.host) this.tally(m.from, m.id, m.choice);
        break;
      case "cap":
        if (inRoom) this.set({ captions: { ...this.state.captions, [m.from]: { text: String(m.text).slice(-200), at: Date.now() } } });
        break;
      case "notes":
        if (inRoom && m.at > this.state.notes.at) this.set({ notes: { text: String(m.text).slice(0, 8000), at: m.at, by: peer?.info.name ?? "" } });
        break;
      case "rec":
        if (inRoom && peer?.info.host) {
          this.set({ recording: m.on });
          this.notify(m.on ? `${peer.info.name} started recording this class` : "Recording stopped");
        }
        break;
      case "breakout":
        if (inRoom && peer?.info.host) {
          const main = this.state.room;
          this.notify(`Going to a breakout room until ${new Date(m.until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`);
          await this.moveTo(m.room, true, { main, room: m.room, until: m.until });
        }
        break;
      case "return":
        if (this.state.breakout) await this.returnFromBreakout();
        break;
      case "mute":
        if (inRoom && peer?.info.host && me.mic) {
          await this.setMic(false);
          this.notify(`${peer.info.name} muted your microphone`);
        }
        break;
      case "bye":
        this.markLeft(m.from);
        this.drop(m.from);
        break;
    }
  }
}
