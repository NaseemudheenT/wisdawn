"use client";

/**
 * Camera face sign-in, for devices without Face ID, Touch ID or Windows Hello (and as a quick way back in).
 *
 * How it works, in the browser only:
 * - Wisdawn asks for the camera (explained first), then finds the face and turns it into 128 numbers (a face
 *   "descriptor"). No photo is kept and nothing is uploaded: only those numbers are saved, on this device.
 * - To make a photo or a video of someone useless, every check asks the person to blink (the eye shapes must
 *   close and open again in the live picture).
 * - Signing in compares the live face with the saved numbers of each learner on this device.
 *
 * It is a convenience lock for this device, not bank-grade security; the device's own Face ID (WebAuthn) stays
 * the strongest option and is offered first wherever the device has it.
 */
import type * as FaceApi from "@vladmandic/face-api";

type Api = typeof FaceApi;
let api: Api | null = null;
let loading: Promise<Api> | null = null;

const KEY = (accountId: string) => `wisdawn-face-${accountId}`;
const MODELS = "/models/face";
/** Distance under which two descriptors are the same person (face-api's usual 0.6, made stricter). */
const MATCH = 0.48;

export async function loadFaceModels(): Promise<Api> {
  if (api) return api;
  if (!loading)
    loading = (async () => {
      const m = (await import("@vladmandic/face-api")) as Api;
      // The bundled TensorFlow picks WebGL when it can; its typings do not list these calls.
      const tf = m.tf as unknown as { setBackend: (b: string) => Promise<boolean>; ready: () => Promise<void> };
      try {
        if (!(await tf.setBackend("webgl"))) await tf.setBackend("cpu");
      } catch {
        await tf.setBackend("cpu");
      }
      await tf.ready();
      await Promise.all([m.nets.tinyFaceDetector.loadFromUri(MODELS), m.nets.faceLandmark68Net.loadFromUri(MODELS), m.nets.faceRecognitionNet.loadFromUri(MODELS)]);
      api = m;
      return m;
    })();
  return loading;
}

/** Starts fetching the face models early (the sign-in page calls this when the device has Wisdawn Face). */
export function preloadFaceModels() {
  void loadFaceModels().catch(() => {});
}

export async function openCamera(video: HTMLVideoElement) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  await video.play();
  return () => stream.getTracks().forEach((t) => t.stop());
}

export async function cameraStatus(): Promise<"granted" | "denied" | "prompt" | "unsupported"> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return "unsupported";
  try {
    const p = await navigator.permissions?.query({ name: "camera" as PermissionName });
    if (p) return p.state as "granted" | "denied" | "prompt";
  } catch {}
  return "prompt";
}

/** Eye openness from the six landmarks of one eye (eye aspect ratio). */
function ear(eye: { x: number; y: number }[]) {
  const d = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
  return (d(eye[1], eye[5]) + d(eye[2], eye[4])) / (2 * d(eye[0], eye[3]));
}

export type ScanStep = "looking" | "hold" | "blink" | "done";

/**
 * Watch the live camera until a real person is seen: a face, held steady, that blinks. Returns the averaged face
 * descriptor of the frames before the blink.
 *
 * Fast on purpose: a few full readings of the face (`samples`), then, if a `gate` is given (sign-in), the face is
 * checked against the saved ones straight away, so a stranger is told at once instead of after the blink. The blink
 * is then watched with the light eye-shape reading only, many times a second, so even a quick blink is caught.
 */
export async function scanLiveFace(
  video: HTMLVideoElement,
  onStep: (s: ScanStep, info?: { box?: { x: number; y: number; w: number; h: number } }) => void,
  signal: AbortSignal,
  timeoutMs = 25_000,
  { samples: need = 4, gate }: { samples?: number; gate?: (d: Float32Array) => boolean } = {},
): Promise<Float32Array> {
  const m = await loadFaceModels();
  const full = new m.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
  const quick = new m.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 });
  const samples: Float32Array[] = [];
  let baseline = 0;
  let closed = false;
  let avg: Float32Array | null = null;
  const start = performance.now();
  const boxOf = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x / video.videoWidth, y: b.y / video.videoHeight, w: b.width / video.videoWidth, h: b.height / video.videoHeight });
  while (!signal.aborted) {
    if (performance.now() - start > timeoutMs) throw new Error("timeout");
    if (!avg) {
      const r = await m.detectSingleFace(video, full).withFaceLandmarks().withFaceDescriptor();
      if (!r) {
        onStep("looking");
        await new Promise((res) => setTimeout(res, 60));
        continue;
      }
      const e = (ear(r.landmarks.getLeftEye()) + ear(r.landmarks.getRightEye())) / 2;
      samples.push(r.descriptor);
      baseline = baseline ? baseline * 0.7 + e * 0.3 : e;
      onStep("hold", { box: boxOf(r.detection.box) });
      if (samples.length < need) continue;
      avg = new Float32Array(128);
      for (const s of samples) for (let i = 0; i < 128; i++) avg[i] += s[i] / samples.length;
      if (gate && !gate(avg)) throw new Error("nomatch");
      continue;
    }
    // The blink, read quickly from the eye shapes alone.
    const r = await m.detectSingleFace(video, quick).withFaceLandmarks();
    if (!r) continue;
    onStep("blink", { box: boxOf(r.detection.box) });
    const e = (ear(r.landmarks.getLeftEye()) + ear(r.landmarks.getRightEye())) / 2;
    if (!closed && e < baseline * 0.74) closed = true;
    else if (closed && e > baseline * 0.86) {
      onStep("done", { box: boxOf(r.detection.box) });
      return avg;
    } else if (!closed) baseline = baseline * 0.9 + e * 0.1;
  }
  throw new Error("aborted");
}

export function saveFace(accountId: string, d: Float32Array) {
  localStorage.setItem(KEY(accountId), JSON.stringify({ v: 1, at: Date.now(), d: Array.from(d, (x) => Math.round(x * 1e5) / 1e5) }));
}
export function hasCameraFace(accountId: string) {
  try {
    return Boolean(localStorage.getItem(KEY(accountId)));
  } catch {
    return false;
  }
}
export function removeCameraFace(accountId: string) {
  localStorage.removeItem(KEY(accountId));
}
function readFace(accountId: string): Float32Array | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY(accountId)) ?? "null") as { d: number[] } | null;
    return v ? Float32Array.from(v.d) : null;
  } catch {
    return null;
  }
}

/** The same check, straight away (the models are already loaded while scanning). */
export function matchFaceNow(d: Float32Array, accountIds: string[]): string | null {
  if (!api) return null;
  let best: { id: string; dist: number } | null = null;
  for (const id of accountIds) {
    const saved = readFace(id);
    if (!saved) continue;
    const dist = api.euclideanDistance(saved, d);
    if (!best || dist < best.dist) best = { id, dist };
  }
  return best && best.dist < MATCH ? best.id : null;
}

/** Which learner on this device the live face belongs to, if any. */
export async function matchFace(d: Float32Array, accountIds: string[]): Promise<string | null> {
  const m = await loadFaceModels();
  let best: { id: string; dist: number } | null = null;
  for (const id of accountIds) {
    const saved = readFace(id);
    if (!saved) continue;
    const dist = m.euclideanDistance(saved, d);
    if (!best || dist < best.dist) best = { id, dist };
  }
  return best && best.dist < MATCH ? best.id : null;
}
