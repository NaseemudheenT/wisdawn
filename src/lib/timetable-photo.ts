"use client";

/**
 * Reads a photo of a timetable or test schedule. With the Wisdawn AI service it reads the whole grid and returns
 * clean lines ("Monday 09:00 Physics"); without it, the photo is read on this device (Tesseract, self-hosted) and
 * the text goes to the same importer. Either way the learner checks the lines before anything is added.
 */
import { readHandwriting } from "./desk";

const toB64 = (b: Blob) =>
  new Promise<string>((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => fail(r.error);
    r.readAsDataURL(b);
  });

/** Shrinks big phone photos so they read quickly (longest side 1800 px). */
async function shrink(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  if (k === 1 && file.size < 4_000_000) return file;
  const c = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.convertToBlob({ type: "image/jpeg", quality: 0.88 });
}

export async function readTimetablePhoto(file: File, onProgress?: (p: number) => void): Promise<{ text: string; by: "ai" | "device" }> {
  const img = await shrink(file);
  try {
    const r = await fetch("/api/vision/timetable", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: await toB64(img), type: img.type }) });
    if (r.ok) {
      const j = (await r.json()) as { text?: string };
      return { text: j.text ?? "", by: "ai" };
    }
  } catch {}
  return { text: await readHandwriting(img, onProgress), by: "device" };
}
