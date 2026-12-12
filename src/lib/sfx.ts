"use client";

import { readLearner } from "./learner-store";

/** Short, friendly sound effects made with Web Audio (no files to load). */
let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export function playSfx(kind: "correct" | "wrong" | "complete" | "tap") {
  try {
    if (!readLearner().sound) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (kind === "correct") {
      tone(784, 0, 0.12, "triangle");
      tone(1175, 0.09, 0.22, "triangle");
    } else if (kind === "wrong") {
      tone(220, 0, 0.18, "square", 0.05);
      tone(185, 0.12, 0.25, "square", 0.05);
    } else if (kind === "complete") {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.1));
    } else {
      tone(660, 0, 0.05, "sine", 0.05);
    }
  } catch {}
}
