"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Mic, MicOff, Music, Plus, Trash2, Upload, Wand2 } from "lucide-react";
import { subjects } from "@/data/subjects";
import { postReel, reelError } from "@/lib/reels";
import { useCloud } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";
import { clearActivity, setActivity } from "@/lib/live-activity";
import { useToast } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";

/**
 * Wisdawn Edits: make a knowledge reel from facts, without showing your face. Write the facts (with a source),
 * pick a moving background and a music bed, optionally narrate with your voice while it renders, and Wisdawn
 * renders a real video file (WebM, 720×1280) in the browser. Post it to Reels for review or download it.
 */
type Bg = "ocean" | "space" | "aurora" | "city" | "paper" | "sunrise";
const BGS: { id: Bg; name: string }[] = [
  { id: "ocean", name: "Deep ocean" },
  { id: "space", name: "Space" },
  { id: "aurora", name: "Aurora" },
  { id: "city", name: "City lights" },
  { id: "sunrise", name: "Sunrise" },
  { id: "paper", name: "Clean paper" },
];
const W = 720;
const H = 1280;

type Draft = { title: string; facts: string[]; source: string; bg: Bg; seconds: number; music: boolean; subject: string };

function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > max && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draw one frame of the reel at time t (seconds). Pure drawing: the preview and the export share it. */
function drawFrame(g: CanvasRenderingContext2D, d: Draft, t: number, stars: Float32Array) {
  const total = (d.facts.length + 1) * d.seconds;
  // background
  if (d.bg === "paper") {
    g.fillStyle = "#f6f1e7";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(60,40,20,0.05)";
    for (let y = 0; y < H; y += 46) g.fillRect(0, y, W, 2);
  } else {
    const pal: Record<Exclude<Bg, "paper">, [string, string, string]> = {
      ocean: ["#03203f", "#0a5f8f", "#021226"],
      space: ["#05030f", "#1d0f45", "#000000"],
      aurora: ["#03121c", "#0f3d4a", "#02080e"],
      city: ["#0b0820", "#2a1450", "#06040f"],
      sunrise: ["#ff9a5a", "#ffcf8a", "#5a3fa0"],
    };
    const [a, b, c] = pal[d.bg];
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, a);
    gr.addColorStop(0.55, b);
    gr.addColorStop(1, c);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    if (d.bg === "space" || d.bg === "city") {
      for (let i = 0; i < stars.length; i += 3) {
        const x = (stars[i] * W + t * (d.bg === "city" ? 6 : 3) * stars[i + 2]) % W;
        const y = stars[i + 1] * H;
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
        if (d.bg === "city") {
          g.fillStyle = `rgba(${200 + stars[i + 2] * 55},${140 + stars[i] * 80},${90 + stars[i + 1] * 120},${0.18 * tw})`;
          g.beginPath();
          g.arc(x, y * 0.9 + H * 0.1, 10 + stars[i + 2] * 34, 0, Math.PI * 2);
          g.fill();
        } else {
          g.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * tw * stars[i + 2]})`;
          g.fillRect(x, y, 1.6 + stars[i + 2] * 1.6, 1.6 + stars[i + 2] * 1.6);
        }
      }
      if (d.bg === "space") {
        const neb = g.createRadialGradient(W * 0.7, H * 0.32, 10, W * 0.7, H * 0.32, 520);
        neb.addColorStop(0, "rgba(160,90,255,0.35)");
        neb.addColorStop(0.5, "rgba(60,120,255,0.12)");
        neb.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = neb;
        g.fillRect(0, 0, W, H);
      }
    }
    if (d.bg === "ocean") {
      for (let k = 0; k < 7; k++) {
        const x = W * (0.1 + k * 0.14) + Math.sin(t * 0.4 + k) * 40;
        const sh = g.createLinearGradient(x, 0, x + 60, H * 0.8);
        sh.addColorStop(0, "rgba(160,230,255,0.22)");
        sh.addColorStop(1, "rgba(160,230,255,0)");
        g.fillStyle = sh;
        g.beginPath();
        g.moveTo(x - 20, 0);
        g.lineTo(x + 30, 0);
        g.lineTo(x + 160, H * 0.85);
        g.lineTo(x + 40, H * 0.85);
        g.fill();
      }
      for (let i = 0; i < stars.length; i += 3) {
        const x = stars[i] * W + Math.sin(t * 0.3 + i) * 12;
        const y = (stars[i + 1] * H + t * 14 * (0.3 + stars[i + 2])) % H;
        g.fillStyle = `rgba(220,240,255,${0.25 + stars[i + 2] * 0.35})`;
        g.fillRect(x, y, 2, 2);
      }
    }
    if (d.bg === "aurora") {
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        for (let x = 0; x <= W; x += 20) {
          const y = H * (0.22 + k * 0.09) + Math.sin(x / 140 + t * 0.6 + k * 2) * 60 + Math.sin(x / 47 + t) * 14;
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.lineTo(W, 0);
        g.lineTo(0, 0);
        g.closePath();
        const ag = g.createLinearGradient(0, 0, 0, H * 0.5);
        ag.addColorStop(0, "rgba(0,0,0,0)");
        ag.addColorStop(1, k === 1 ? "rgba(170,90,255,0.25)" : "rgba(60,255,170,0.22)");
        g.fillStyle = ag;
        g.fill();
      }
    }
    if (d.bg === "sunrise") {
      const sun = g.createRadialGradient(W / 2, H * 0.62, 10, W / 2, H * 0.62, 300);
      sun.addColorStop(0, "rgba(255,255,230,0.95)");
      sun.addColorStop(0.3, "rgba(255,210,140,0.5)");
      sun.addColorStop(1, "rgba(255,160,90,0)");
      g.fillStyle = sun;
      g.fillRect(0, 0, W, H);
    }
  }
  const dark = d.bg !== "paper" && d.bg !== "sunrise";
  const ink = dark ? "#ffffff" : "#1c1530";
  const soft = dark ? "rgba(255,255,255,0.72)" : "rgba(28,21,48,0.7)";
  // progress
  const n = d.facts.length + 1;
  const idx = Math.min(n - 1, Math.floor(t / d.seconds));
  const local = t - idx * d.seconds;
  for (let i = 0; i < n; i++) {
    const x = 40 + (i * (W - 80)) / n;
    const w = (W - 80) / n - 8;
    g.fillStyle = dark ? "rgba(255,255,255,0.25)" : "rgba(28,21,48,0.18)";
    g.fillRect(x, 48, w, 6);
    g.fillStyle = ink;
    g.fillRect(x, 48, i < idx ? w : i === idx ? (w * local) / d.seconds : 0, 6);
  }
  // card
  const enter = Math.min(1, local / 0.6);
  const leave = Math.max(0, (local - (d.seconds - 0.45)) / 0.45);
  const alpha = enter * (1 - leave);
  const dy = (1 - enter) * 60 - leave * 40;
  g.save();
  g.globalAlpha = alpha;
  g.textAlign = "center";
  if (idx === 0) {
    g.fillStyle = soft;
    g.font = "700 34px system-ui, sans-serif";
    g.fillText((subjects.find((s) => s.id === d.subject)?.name ?? "Did you know?").toUpperCase(), W / 2, H * 0.36 + dy);
    g.fillStyle = ink;
    g.font = "800 78px system-ui, sans-serif";
    wrap(g, d.title || "Your reel", W - 120).forEach((l, i) => g.fillText(l, W / 2, H * 0.36 + 100 + i * 90 + dy));
  } else {
    const fact = d.facts[idx - 1] ?? "";
    g.fillStyle = soft;
    g.font = "700 30px system-ui, sans-serif";
    g.fillText(`FACT ${idx}`, W / 2, H * 0.3 + dy);
    g.fillStyle = ink;
    g.font = "750 56px system-ui, sans-serif";
    const lines = wrap(g, fact, W - 120);
    const shown = Math.floor(Math.min(1, local / (d.seconds * 0.55)) * fact.split(/\s+/).length);
    let count = 0;
    lines.forEach((l, i) => {
      const words = l.split(" ");
      const visible = words.filter(() => count++ < Math.max(1, shown)).join(" ");
      g.fillText(visible, W / 2, H * 0.3 + 90 + i * 70 + dy);
    });
  }
  g.restore();
  // footer
  g.textAlign = "center";
  g.fillStyle = soft;
  g.font = "600 24px system-ui, sans-serif";
  if (d.source && t > total - d.seconds) g.fillText(`Source: ${d.source}`.slice(0, 60), W / 2, H - 120);
  g.font = "700 24px system-ui, sans-serif";
  g.fillText("Made with Wisdawn Edits", W / 2, H - 70);
}

/** A soft music bed (two slow chords and a pad), made in the browser so there is nothing to license. */
function musicBed(ctx: AudioContext, out: AudioNode, seconds: number) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 1.2);
  master.gain.setValueAtTime(0.12, ctx.currentTime + Math.max(1.3, seconds - 1.5));
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + seconds);
  master.connect(out);
  const chords = [
    [220, 277.18, 329.63],
    [196, 246.94, 293.66],
    [174.61, 220, 261.63],
    [196, 246.94, 329.63],
  ];
  const len = 4;
  for (let i = 0; i * len < seconds; i++) {
    const c = chords[i % chords.length];
    for (const f of c) {
      const o = ctx.createOscillator();
      const gn = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t0 = ctx.currentTime + i * len;
      gn.gain.setValueAtTime(0, t0);
      gn.gain.linearRampToValueAtTime(0.3, t0 + 1.2);
      gn.gain.linearRampToValueAtTime(0, t0 + len + 0.8);
      o.connect(gn).connect(master);
      o.start(t0);
      o.stop(t0 + len + 1);
    }
  }
}

export function WisdawnEdits() {
  const s = useLearner();
  const c = useCloud();
  const { toast } = useToast();
  const child = audienceOf(s?.profile) === "child";
  const canvas = useRef<HTMLCanvasElement>(null);
  const [d, setD] = useState<Draft>({ title: "", facts: ["", ""], source: "", bg: "ocean", seconds: 4, music: true, subject: "oceans" });
  const [voice, setVoice] = useState(false);
  const [busy, setBusy] = useState(0);
  const [out, setOut] = useState<{ blob: Blob; url: string; seconds: number } | null>(null);
  const [err, setErr] = useState("");
  const stars = useRef<Float32Array | null>(null);
  const draft = useRef(d);
  useEffect(() => {
    draft.current = d;
  }, [d]);

  // live preview
  useEffect(() => {
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    if (!stars.current) {
      const arr = new Float32Array(360);
      let seed = 7;
      for (let i = 0; i < arr.length; i++) {
        seed = (seed * 16807) % 2147483647;
        arr[i] = seed / 2147483647;
      }
      stars.current = arr;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      if (!busy) {
        const dd = draft.current;
        const total = (dd.facts.length + 1) * dd.seconds;
        drawFrame(g, dd, ((now - t0) / 1000) % total, stars.current!);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [busy, out]);
  useEffect(() => () => (out ? URL.revokeObjectURL(out.url) : undefined), [out]);

  const valid = d.title.trim().length >= 2 && d.facts.filter((f) => f.trim().length > 5).length >= 1 && d.source.trim().length >= 3;

  const render = async () => {
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!cv || !g || !stars.current) return;
    setErr("");
    setOut(null);
    const facts = d.facts.map((f) => f.trim()).filter(Boolean);
    const dd = { ...d, facts };
    const seconds = (facts.length + 1) * d.seconds;
    const types = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
    const type = types.find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? "";
    if (!("captureStream" in cv) || typeof MediaRecorder === "undefined") return setErr("This browser can't make videos. Try Chrome, Edge or Firefox on a computer.");
    let mic: MediaStream | null = null;
    if (voice) {
      try {
        mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch {
        return setErr("Wisdawn can't use your microphone. Allow it, or turn voice-over off.");
      }
    }
    const ctx = new AudioContext();
    const dest = ctx.createMediaStreamDestination();
    if (d.music) musicBed(ctx, dest, seconds);
    if (mic) ctx.createMediaStreamSource(mic).connect(dest);
    const video = (cv as HTMLCanvasElement).captureStream(30);
    const stream = new MediaStream([...video.getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 4_000_000 } : undefined);
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const done = new Promise<void>((res) => (rec.onstop = () => res()));
    rec.start(500);
    const start = performance.now();
    setBusy(0.001);
    await new Promise<void>((res) => {
      const step = () => {
        const t = (performance.now() - start) / 1000;
        drawFrame(g, dd, Math.min(t, seconds - 0.001), stars.current!);
        const p = Math.min(1, t / seconds);
        setBusy(p);
        setActivity({ id: "edits", icon: "🎞️", title: "Making your reel", detail: `${Math.round(p * 100)}%`, progress: p, href: "/reels", priority: 2 });
        if (t < seconds) requestAnimationFrame(step);
        else res();
      };
      requestAnimationFrame(step);
    });
    rec.stop();
    await done;
    mic?.getTracks().forEach((tr) => tr.stop());
    void ctx.close();
    clearActivity("edits");
    setBusy(0);
    const blob = new Blob(parts, { type: (rec.mimeType || type || "video/webm").split(";")[0] });
    setOut({ blob, url: URL.createObjectURL(blob), seconds });
  };

  const post = async () => {
    if (!out || !c.id) return;
    try {
      await postReel(c.id, out.blob, { title: d.title.trim(), subject: d.subject, description: `${d.facts.filter(Boolean).join(" · ").slice(0, 400)} (Source: ${d.source})`.slice(0, 500), classId: "", classOnly: false, seconds: out.seconds });
      toast({ title: "Reel sent for review", body: "Wisdawn checks the facts before it goes public.", tone: "ok" });
    } catch (e) {
      setErr(reelError(e));
    }
  };

  const field = "w-full rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink";
  return (
    <section className="glass grid gap-4 rounded-3xl p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(160deg,#ff7a59,#c2306b)] text-white">
          <Wand2 className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-h3 font-[700]">Wisdawn Edits: make a fact reel</h2>
          <p className="text-small font-semibold text-fg-2">No camera, no face. Write true facts with their source, choose a moving background and music, add your voice if you like, and Wisdawn makes a real video.</p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="grid content-start gap-2.5">
          <input className={cn(field, "h-11")} maxLength={70} placeholder="Title, e.g. Why octopuses have three hearts" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} aria-label="Title" />
          {d.facts.map((f, i) => (
            <div key={i} className="flex gap-2">
              <textarea className={cn(field, "h-20 py-2")} maxLength={140} placeholder={`Fact ${i + 1} (one clear sentence)`} value={f} onChange={(e) => setD({ ...d, facts: d.facts.map((x, k) => (k === i ? e.target.value : x)) })} aria-label={`Fact ${i + 1}`} />
              {d.facts.length > 1 ? (
                <button type="button" aria-label={`Remove fact ${i + 1}`} onClick={() => setD({ ...d, facts: d.facts.filter((_, k) => k !== i) })} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-subtle">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              ) : null}
            </div>
          ))}
          {d.facts.length < 6 ? (
            <button type="button" onClick={() => setD({ ...d, facts: [...d.facts, ""] })} className="inline-flex h-10 items-center gap-1.5 justify-self-start rounded-full bg-subtle px-4 text-small font-bold">
              <Plus className="size-4" aria-hidden /> Add a fact
            </button>
          ) : null}
          <input className={cn(field, "h-11")} maxLength={80} placeholder="Source (where the facts come from), e.g. NOAA Ocean Service" value={d.source} onChange={(e) => setD({ ...d, source: e.target.value })} aria-label="Source" />
          <div className="grid gap-2 sm:grid-cols-2">
            <select className={cn(field, "h-11")} value={d.subject} onChange={(e) => setD({ ...d, subject: e.target.value })} aria-label="Course">
              {subjects.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <select className={cn(field, "h-11")} value={d.seconds} onChange={(e) => setD({ ...d, seconds: Number(e.target.value) })} aria-label="Seconds per card">
              {[3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} seconds per card
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Background">
            {BGS.map((b) => (
              <button key={b.id} type="button" role="radio" aria-checked={d.bg === b.id} onClick={() => setD({ ...d, bg: b.id })} className={cn("h-9 rounded-full px-3 text-small font-bold", d.bg === b.id ? "bg-ink-soft text-ink" : "bg-subtle")}>
                {b.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={d.music} onClick={() => setD({ ...d, music: !d.music })} className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-small font-bold", d.music ? "bg-ink-soft text-ink" : "bg-subtle")}>
              <Music className="size-4" aria-hidden /> Calm music {d.music ? "on" : "off"}
            </button>
            <button type="button" aria-pressed={voice} onClick={() => setVoice(!voice)} className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-small font-bold", voice ? "bg-ink-soft text-ink" : "bg-subtle")}>
              {voice ? <Mic className="size-4" aria-hidden /> : <MicOff className="size-4" aria-hidden />} My voice-over {voice ? "on" : "off"}
            </button>
          </div>
          {voice ? <p className="text-caption font-semibold text-fg-3">While it renders, read your facts aloud: your voice is recorded into the video. Your camera is never used.</p> : null}
          <button type="button" disabled={!valid || busy > 0} onClick={() => void render()} className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-50">
            {busy > 0 ? `Making your video… ${Math.round(busy * 100)}%` : "Make the video"}
          </button>
          {!valid ? <p className="text-caption font-semibold text-fg-3">Add a title, at least one fact and where it comes from.</p> : null}
          {err ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{err}</p> : null}
        </div>
        <div className="grid content-start gap-2">
          {out ? (
            <video src={out.url} controls playsInline className="aspect-[9/16] w-full rounded-3xl bg-black" />
          ) : (
            <canvas ref={canvas} width={W} height={H} className="aspect-[9/16] w-full rounded-3xl bg-black shadow-xl" aria-label="Preview of your reel" />
          )}
          {out ? (
            <>
              <a href={out.url} download={`${d.title.trim() || "Wisdawn reel"}.webm`.replace(/[^\p{L}\p{N} ._-]/gu, "")} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-subtle font-bold">
                <Download className="size-4" aria-hidden /> Download video
              </a>
              {c.id && !child ? (
                <button type="button" onClick={() => void post()} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white">
                  <Upload className="size-4" aria-hidden /> Post to Reels for review
                </button>
              ) : (
                <p className="text-caption font-semibold text-fg-3">{child ? "Ask your teacher to share it with your class." : "Sign in to the Wisdawn cloud to post it."}</p>
              )}
              <button type="button" onClick={() => setOut(null)} className="h-10 rounded-xl text-small font-bold text-fg-2 hover:bg-subtle">
                Edit again
              </button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
