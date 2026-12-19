"use client";

import { cloud, cloudConfigured } from "./cloud";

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
const ICE: RTCIceServer[] = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
const ROOM_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newRoomCode() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(b, (x) => ROOM_CHARS[x % ROOM_CHARS.length]).join("");
}
export const cleanRoom = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
export const validRoom = (s: string) => /^[A-Z0-9]{6,12}$/.test(s);

export type Stroke = { id: string; color: string; w: number; pts: number[] };
type Who = { from: string; name: string; host: boolean };
type Flags = { mic: boolean; cam: boolean; screen: boolean; hand: boolean };
export type Sig =
  | ({ t: "knock" } & Who)
  | { t: "admit" | "deny" | "full" | "remove"; from: string; to: string }
  | ({ t: "ready" } & Who)
  | ({ t: "offer"; to: string; sdp: string } & Who & Flags)
  | ({ t: "answer"; from: string; to: string; sdp: string } & Flags)
  | ({ t: "state" } & { from: string } & Flags)
  | { t: "chat"; from: string; name: string; text: string; at: number; id: string }
  | { t: "draw"; from: string; s: Stroke }
  | { t: "clear"; from: string }
  | { t: "board"; from: string; to: string; strokes: Stroke[] }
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
  knocks: { id: string; name: string }[];
  chat: ChatLine[];
  strokes: Stroke[];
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

  constructor(name: string, localMode = false) {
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
      strokes: [],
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
    this.t = openTransport(room, this.localMode, (m) => void this.onMsg(m), (ok) => {
      if (!ok) {
        this.set({ phase: "error", error: "Wisdawn couldn't reach the live service. Check your connection and try again." });
        return;
      }
      if (this.state.phase !== "connecting") return;
      if (host) this.enter();
      else {
        this.set({ phase: "waiting" });
        const knock = () => this.send({ t: "knock", from: this.state.me.id, name: this.state.me.name, host: false });
        knock();
        this.knockTimer = window.setInterval(knock, 4000);
      }
    });
  }
  private enter() {
    window.clearInterval(this.knockTimer);
    this.set({ phase: "in" });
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
    if (!clean) return;
    const line = { id: crypto.randomUUID(), from: this.state.me.id, name: this.state.me.name, text: clean, at: Date.now() };
    this.send({ t: "chat", ...line });
    this.set({ chat: [...this.state.chat, { ...line, mine: true }].slice(-200) });
  }
  draw(s: Stroke) {
    this.send({ t: "draw", from: this.state.me.id, s });
    this.set({ strokes: [...this.state.strokes, s].slice(-400) });
  }
  clearBoard() {
    this.send({ t: "clear", from: this.state.me.id });
    this.set({ strokes: [] });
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
        if (inRoom && me.host && !this.pcs.has(m.from) && !this.state.knocks.some((k) => k.id === m.from)) {
          this.set({ knocks: [...this.state.knocks, { id: m.from, name: m.name.slice(0, 40) || "Guest" }] });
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
        if (me.host && this.state.strokes.length) this.send({ t: "board", from: me.id, to: m.from, strokes: this.state.strokes });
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
      case "draw":
        if (inRoom) this.set({ strokes: [...this.state.strokes, m.s].slice(-400) });
        break;
      case "clear":
        if (inRoom) this.set({ strokes: [] });
        break;
      case "board":
        if (inRoom) this.set({ strokes: m.strokes.slice(-400) });
        break;
      case "mute":
        if (inRoom && peer?.info.host && me.mic) {
          await this.setMic(false);
          this.notify(`${peer.info.name} muted your microphone`);
        }
        break;
      case "bye":
        this.drop(m.from);
        break;
    }
  }
}
