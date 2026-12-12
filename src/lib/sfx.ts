"use client";

import { readLearner } from "./learner-store";

/**
 * Short, friendly sound effects made with Web Audio (no files to load, so they always work offline).
 * Browsers keep audio asleep until the first tap; unlockAudio() wakes it on that first touch, and every sound
 * wakes it again if the system paused it (phones do this after a call or when the screen locks).
 */
let ctx: AudioContext | null = null;

function audio() {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call once: the first tap or key press anywhere wakes the audio, so the first sound is never lost. */
export function unlockAudio() {
  const wake = () => {
    try {
      const c = audio();
      if (c) {
        // A silent blip finishes the unlock on iPhone and iPad.
        const b = c.createBuffer(1, 1, 22050);
        const s = c.createBufferSource();
        s.buffer = b;
        s.connect(c.destination);
        s.start(0);
      }
    } catch {}
    window.removeEventListener("pointerdown", wake);
    window.removeEventListener("keydown", wake);
  };
  window.addEventListener("pointerdown", wake, { once: true });
  window.addEventListener("keydown", wake, { once: true });
}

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
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export type Sfx = "correct" | "wrong" | "complete" | "tap" | "coin" | "pop" | "whoosh" | "switch" | "levelup";

export function playSfx(kind: Sfx) {
  try {
    if (!readLearner().sound) return;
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
      default:
        tone(660, 0, 0.05, "sine", 0.05);
    }
  } catch {}
}
