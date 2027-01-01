"use client";

import { readLearner } from "./learner-store";
import { appVolume } from "./app-volume";
import { chosenOutput } from "./audio-devices";

/**
 * Learning sounds only: right and wrong answers, finishing a lesson, a level up, chess moves. They are made with
 * Web Audio (no files to load). Buttons, menus, tabs, cards and navigation are silent: there is no click sound
 * anywhere in Wisdawn. The audio context is created the first time a learning sound plays (always after a tap).
 */
let ctx: AudioContext | null = null;
/** Every sound goes through one gentle compressor so it is clear and loud enough, but never harsh. */
let out: AudioNode | null = null;

function audio() {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    const master = ctx.createGain();
    master.gain.value = 1.35 * appVolume();
    gainNode = master;
    comp.connect(master).connect(ctx.destination);
    out = comp;
    // Learning sounds go to the output chosen in the Control Center, where the browser can route sound.
    applySink(chosenOutput());
  }
  if (ctx.state === "suspended" || (ctx.state as string) === "interrupted") void ctx.resume();
  return ctx;
}

type SinkCtx = AudioContext & { setSinkId?: (id: string) => Promise<void> };
function applySink(id: string) {
  const c = ctx as SinkCtx | null;
  if (!c?.setSinkId) return;
  void c.setSinkId(id === "default" ? "" : id).catch(() => {});
}
if (typeof window !== "undefined") window.addEventListener("wisdawn:sink", (e) => applySink(String((e as CustomEvent).detail)));

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.12, slideTo?: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + start + dur);
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(out ?? ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export type Sfx = "correct" | "wrong" | "complete" | "tap" | "tick" | "nav" | "coin" | "pop" | "whoosh" | "switch" | "levelup" | "close";

/** Sound is on unless the learner turned it off (also before sign-up, on the intro). */
function soundOn() {
  try {
    const s = readLearner();
    return s ? s.sound !== false : true;
  } catch {
    return true;
  }
}

let gainNode: GainNode | null = null;
// The app's volume (which Wis can change) scales every learning sound.
if (typeof window !== "undefined")
  window.addEventListener("wisdawn:volume", () => {
    if (gainNode) gainNode.gain.value = 1.35 * appVolume();
  });

export function playSfx(kind: Sfx) {
  try {
    if (!soundOn()) return;
    if (!audio()) return;
    switch (kind) {
      case "correct":
        tone(784, 0, 0.12, "triangle");
        tone(1175, 0.09, 0.22, "triangle");
        break;
      case "wrong":
        tone(220, 0, 0.18, "square", 0.05);
        tone(185, 0.12, 0.25, "square", 0.05);
        break;
      case "complete":
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.1));
        break;
      case "coin":
        tone(988, 0, 0.08, "square", 0.04);
        tone(1319, 0.07, 0.22, "square", 0.04);
        break;
      case "pop":
        tone(420, 0, 0.09, "sine", 0.08, 720);
        break;
      case "whoosh":
        tone(300, 0, 0.28, "sine", 0.05, 900);
        tone(450, 0.04, 0.24, "triangle", 0.03, 1200);
        break;
      case "switch":
        tone(880, 0, 0.05, "triangle", 0.06);
        tone(660, 0.05, 0.08, "triangle", 0.05);
        break;
      case "levelup":
        [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.35, "triangle", 0.09));
        tone(1568, 0.5, 0.5, "sine", 0.06);
        break;
      case "tick":
        tone(1320, 0, 0.035, "triangle", 0.07);
        break;
      case "nav":
        tone(740, 0, 0.06, "sine", 0.09);
        tone(988, 0.04, 0.08, "sine", 0.06);
        break;
      case "close":
        tone(620, 0, 0.08, "sine", 0.08, 420);
        break;
      default:
        tone(880, 0, 0.045, "triangle", 0.1);
        tone(1320, 0.012, 0.03, "sine", 0.04);
    }
  } catch {}
}
