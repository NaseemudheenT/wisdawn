"use client";

import { useEffect, useSyncExternalStore } from "react";
import { pauseSpeech, speechState } from "./speech";

/**
 * Sound output: which speakers or headphones the device is using, and when headphones are connected or
 * removed. Browsers only list outputs on some systems (Chrome and Edge do; Safari does not), and they only
 * share device names after the learner allows the microphone; Wisdawn says exactly what it can see.
 * Taking headphones off pauses read-aloud, as phones do with music.
 */
export type OutputState = {
  supported: boolean;
  /** Device names are known (after microphone permission). */
  named: boolean;
  outputs: { id: string; label: string; headphones: boolean }[];
  /** What sound is playing through now (the system default). */
  current: { label: string; headphones: boolean } | null;
  /** Wisdawn's choice for learning sounds, when the browser can route sound (setSinkId). */
  chosen: string;
  canRoute: boolean;
};

const HEAD = /head(phone|set)|earphone|ear ?buds?|airpods|buds|bluetooth|hands-?free|\bbt\b|jabra|bose|beats|wh-|wf-|soundcore|jbl|sennheiser|skullcandy|boat|noise/i;
const CHOSEN_KEY = "wisdawn-sink";

let snap: OutputState = { supported: false, named: false, outputs: [], current: null, chosen: "default", canRoute: false };
const subs = new Set<() => void>();
const emit = (next: OutputState) => {
  snap = next;
  subs.forEach((f) => f());
};

async function scan() {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) return;
  const all = await navigator.mediaDevices.enumerateDevices();
  const outs = all.filter((d) => d.kind === "audiooutput");
  const named = all.some((d) => d.label);
  const clean = (l: string) => l.replace(/^(Default|Communications) - /, "").replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, "");
  const outputs = outs
    .filter((d) => d.deviceId !== "communications")
    .map((d) => ({ id: d.deviceId, label: d.label ? clean(d.label) : d.deviceId === "default" ? "System default" : "Sound output", headphones: HEAD.test(d.label) }));
  const def = outs.find((d) => d.deviceId === "default") ?? outs[0];
  const prev = snap;
  let chosen = "default";
  try {
    chosen = localStorage.getItem(CHOSEN_KEY) || "default";
  } catch {}
  const next: OutputState = {
    supported: outs.length > 0,
    named,
    outputs,
    current: def ? { label: def.label ? clean(def.label) : "This device's speakers", headphones: HEAD.test(def.label) } : null,
    chosen,
    canRoute: typeof AudioContext !== "undefined" && "setSinkId" in AudioContext.prototype,
  };
  // Tell the island what changed.
  if (prev.supported && named) {
    const before = new Set(prev.outputs.map((o) => o.label));
    const after = new Set(next.outputs.map((o) => o.label));
    const added = next.outputs.find((o) => !before.has(o.label) && o.id !== "default");
    const removed = prev.outputs.find((o) => !after.has(o.label) && o.id !== "default");
    if (added) window.dispatchEvent(new CustomEvent("wisdawn:audio-device", { detail: { type: "connected", label: added.label, headphones: added.headphones } }));
    if (removed) {
      window.dispatchEvent(new CustomEvent("wisdawn:audio-device", { detail: { type: "removed", label: removed.label, headphones: removed.headphones } }));
      if (removed.headphones && speechState() === "playing") pauseSpeech();
    }
  } else if (prev.supported && prev.current?.headphones && !next.current?.headphones && speechState() === "playing") {
    pauseSpeech();
  }
  emit(next);
}

let started = false;
function start() {
  if (started || typeof navigator === "undefined" || !navigator.mediaDevices) return;
  started = true;
  void scan();
  navigator.mediaDevices.addEventListener?.("devicechange", () => void scan());
}

export function useAudioOutputs(): OutputState {
  useEffect(() => start(), []);
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => snap,
    () => snap,
  );
}

/** Look again (after the microphone was allowed, device names appear). */
export const rescanOutputs = () => void scan();

/** Send Wisdawn's learning sounds to a chosen output (where the browser allows it). */
export function chooseOutput(id: string) {
  try {
    localStorage.setItem(CHOSEN_KEY, id);
  } catch {}
  window.dispatchEvent(new CustomEvent("wisdawn:sink", { detail: id }));
  emit({ ...snap, chosen: id });
}
export function chosenOutput() {
  try {
    return localStorage.getItem(CHOSEN_KEY) || "default";
  } catch {
    return "default";
  }
}
