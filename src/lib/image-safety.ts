"use client";

/**
 * Checks photos and videos for adult content on the device, before they're sent in WisMessage and again before
 * they're shown (so a picture that slipped past someone else's check is still hidden). Uses an open image model
 * (NSFWJS, MobileNet V2) that runs in the browser: nothing is uploaded for checking, which matters because chats are
 * end-to-end encrypted. No automatic check is perfect, so reporting stays one tap away.
 */
type Prediction = { className: string; probability: number };
type Model = { classify: (img: HTMLImageElement | HTMLCanvasElement) => Promise<Prediction[]> };

let model: Promise<Model> | null = null;
function load(): Promise<Model> {
  model ??= (async () => {
    await import("@tensorflow/tfjs");
    const [{ load: loadModel }, { MobileNetV2Model }] = await Promise.all([import("nsfwjs/core"), import("nsfwjs/models/mobilenet_v2")]);
    return (await loadModel("MobileNetV2", { modelDefinitions: [MobileNetV2Model] })) as unknown as Model;
  })();
  return model;
}

/** The rule, kept separate so it can be tested: explicit content, or clearly sexual content, is not allowed. */
export function verdict(p: Prediction[]): { safe: boolean; why?: string } {
  const v = (n: string) => p.find((x) => x.className === n)?.probability ?? 0;
  if (v("Porn") + v("Hentai") > 0.5) return { safe: false, why: "adult content" };
  if (v("Sexy") > 0.75) return { safe: false, why: "sexual content" };
  return { safe: true };
}

const imageOf = (url: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = fail;
    i.src = url;
  });

/** Up to three frames of a video (at a quarter, half and three quarters), as canvases. */
async function framesOf(url: string): Promise<HTMLCanvasElement[]> {
  const v = document.createElement("video");
  v.muted = true;
  v.preload = "auto";
  v.src = url;
  await new Promise((ok, fail) => {
    v.onloadeddata = ok;
    v.onerror = fail;
  });
  const out: HTMLCanvasElement[] = [];
  for (const f of [0.25, 0.5, 0.75]) {
    v.currentTime = (v.duration || 1) * f;
    await new Promise((ok) => (v.onseeked = ok));
    const c = document.createElement("canvas");
    c.width = 224;
    c.height = Math.round((224 * v.videoHeight) / Math.max(1, v.videoWidth)) || 224;
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
    out.push(c);
  }
  return out;
}

const cache = new Map<string, { safe: boolean; why?: string }>();

/** Is this photo or video safe to send or show? Anything else (documents, audio) passes. */
export async function checkMedia(file: Blob, key?: string): Promise<{ safe: boolean; why?: string }> {
  if (key && cache.has(key)) return cache.get(key)!;
  const kind = file.type.split("/")[0];
  if (kind !== "image" && kind !== "video") return { safe: true };
  const url = URL.createObjectURL(file);
  try {
    const m = await load();
    const targets = kind === "image" ? [await imageOf(url)] : await framesOf(url);
    for (const t of targets) {
      const r = verdict(await m.classify(t));
      if (!r.safe) {
        if (key) cache.set(key, r);
        return r;
      }
    }
    const ok = { safe: true };
    if (key) cache.set(key, ok);
    return ok;
  } catch {
    // If the checker can't run (very old browser), images still need the rules and reporting.
    return { safe: true };
  } finally {
    URL.revokeObjectURL(url);
  }
}
