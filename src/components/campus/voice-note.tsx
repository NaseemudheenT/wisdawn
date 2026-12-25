"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Pause, Play, Square, Trash2 } from "lucide-react";
import { openFile, type ChatFile } from "@/lib/chat";
import { cn } from "@/lib/cn";

const MAX_SECONDS = 120;

/**
 * Record a voice message (up to two minutes). It's sent like any WisTalk file: encrypted on this device, so only
 * the people in the chat can play it. Tap to start, tap the square to send, or the bin to throw it away.
 */
export function VoiceRecorder({ onSend, disabled }: { onSend: (f: File) => Promise<void>; disabled?: boolean }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const chunks = useRef<Blob[]>([]);
  const keep = useRef(true);
  const timer = useRef(0);
  const stream = useRef<MediaStream | null>(null);

  useEffect(
    () => () => {
      window.clearInterval(timer.current);
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  const start = async () => {
    setErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      stream.current = s;
      const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.(t)) ?? "";
      const r = new MediaRecorder(s, type ? { mimeType: type } : undefined);
      chunks.current = [];
      keep.current = true;
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = async () => {
        window.clearInterval(timer.current);
        s.getTracks().forEach((t) => t.stop());
        setRec(null);
        if (!keep.current || !chunks.current.length) return;
        const mime = r.mimeType || "audio/webm";
        const ext = mime.includes("mp4") ? "m4a" : "webm";
        const blob = new Blob(chunks.current, { type: mime.split(";")[0] });
        await onSend(new File([blob], `Voice message.${ext}`, { type: blob.type })).catch((e: Error) => setErr(e.message));
      };
      r.start(250);
      setRec(r);
      setSecs(0);
      const t0 = Date.now();
      timer.current = window.setInterval(() => {
        const s2 = Math.floor((Date.now() - t0) / 1000);
        setSecs(s2);
        if (s2 >= MAX_SECONDS) r.stop();
      }, 250);
    } catch {
      setErr("Allow the microphone to record a voice message.");
    }
  };

  if (rec)
    return (
      <div className="flex h-11 flex-1 items-center gap-2 rounded-[20px] bg-bad-soft px-3">
        <span className="size-2.5 animate-pulse rounded-full bg-bad" aria-hidden />
        <span className="flex-1 text-small font-bold tabular">Recording {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span>
        <button type="button" onClick={() => ((keep.current = false), rec.stop())} aria-label="Delete the recording" className="grid size-9 place-items-center rounded-full hover:bg-white/50">
          <Trash2 className="size-4" aria-hidden />
        </button>
        <button type="button" onClick={() => rec.stop()} aria-label="Send the voice message" className="grid size-9 place-items-center rounded-full bg-[#1f2fa8] text-white">
          <Square className="size-3.5 fill-current" aria-hidden />
        </button>
      </div>
    );
  return (
    <>
      <button type="button" disabled={disabled} onClick={() => void start()} aria-label="Record a voice message" title={err || "Record a voice message"} className="grid size-11 shrink-0 place-items-center rounded-full bg-subtle hover:bg-muted disabled:opacity-40">
        <Mic className="size-5" aria-hidden />
      </button>
      {err ? (
        <span role="alert" className="sr-only">
          {err}
        </span>
      ) : null}
    </>
  );
}

/** A voice message in the chat: decrypted on this device, with play, pause and a progress line. */
export function VoiceBubble({ room, f, mine }: { room: string; f: ChatFile; mine: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const play = async () => {
    try {
      const u = url ?? (await openFile(room, f));
      setUrl(u);
      if (!audio.current) {
        const a = new Audio(u);
        a.ontimeupdate = () => setPos(a.duration ? a.currentTime / a.duration : 0);
        a.onended = () => (setPlaying(false), setPos(0));
        audio.current = a;
      }
      if (audio.current.paused) {
        await audio.current.play();
        setPlaying(true);
      } else {
        audio.current.pause();
        setPlaying(false);
      }
    } catch {
      setFailed(true);
    }
  };
  useEffect(() => () => audio.current?.pause(), []);
  return (
    <button type="button" onClick={() => void play()} className={cn("flex min-w-[200px] items-center gap-3 rounded-2xl p-2 text-left", mine ? "bg-white/15" : "bg-elevated/70")} aria-label={playing ? "Pause voice message" : "Play voice message"}>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", mine ? "bg-white text-[#1f2fa8]" : "bg-[#1f2fa8] text-white")}>
        {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4 translate-x-px" aria-hidden />}
      </span>
      <span className="grid min-w-0 flex-1 gap-1">
        <span className="relative h-1.5 overflow-hidden rounded-full bg-current/20">
          <span className="absolute inset-y-0 left-0 rounded-full bg-current" style={{ width: `${Math.round(pos * 100)}%` }} />
        </span>
        <span className={cn("text-caption font-semibold", mine ? "text-white/75" : "text-fg-3")}>{failed ? "Couldn't play" : "Voice message"}</span>
      </span>
    </button>
  );
}
