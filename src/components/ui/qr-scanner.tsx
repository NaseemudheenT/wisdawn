"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ImageUp, X } from "lucide-react";

/**
 * Scans a QR code with the camera (or from a photo, when the camera isn't allowed): a Wisdawn ID card, a class
 * code on the host's screen. Decoding happens on the device (jsQR); the camera stops as soon as a code is read
 * or the scanner closes.
 */
export function QrScanner({ title, hint, onResult, onClose }: { title: string; hint: string; onResult: (text: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState("");
  const done = useRef(false);
  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const g = canvas.getContext("2d", { willReadFrequently: true });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (stopped) return stream.getTracks().forEach((t) => t.stop());
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        const { default: jsQR } = await import("jsqr");
        let last = 0;
        const tick = (t: number) => {
          if (stopped || done.current) return;
          raf = requestAnimationFrame(tick);
          if (t - last < 150 || !g || !v.videoWidth) return;
          last = t;
          const w = 480;
          const h = Math.round((v.videoHeight / v.videoWidth) * w);
          canvas.width = w;
          canvas.height = h;
          g.drawImage(v, 0, 0, w, h);
          const code = jsQR(g.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "attemptBoth" });
          if (code?.data) {
            done.current = true;
            onResult(code.data);
          }
        };
        raf = requestAnimationFrame(tick);
      } catch {
        setErr("The camera isn't available. Allow it for Wisdawn, or choose a photo of the code.");
      }
    })();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onResult]);
  const fromPhoto = async (f: File) => {
    const bmp = await createImageBitmap(f);
    const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    const g = c.getContext("2d")!;
    g.drawImage(bmp, 0, 0, c.width, c.height);
    const { default: jsQR } = await import("jsqr");
    const code = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: "attemptBoth" });
    if (code?.data) onResult(code.data);
    else setErr("No code found in that photo. Try a sharper, closer photo.");
  };
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[120] grid place-items-center bg-[#05061a]/80 p-4 backdrop-blur-md">
      <div className="glass grid w-full max-w-md gap-3 rounded-[28px] p-5 text-center">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-h3 font-[700]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-subtle">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-black">
          <video ref={video} playsInline muted className="size-full object-cover" />
          <div className="pointer-events-none absolute inset-[14%] rounded-3xl border-4 border-white/80 shadow-[0_0_0_999px_rgb(0_0_0/0.35)]" />
          {!err ? <Camera className="pointer-events-none absolute left-3 top-3 size-5 text-white/80" aria-hidden /> : null}
        </div>
        <p className="text-small font-semibold text-fg-2">{err || hint}</p>
        <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-subtle font-bold">
          <ImageUp className="size-5" aria-hidden /> Choose a photo of the code
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && void fromPhoto(e.target.files[0])} />
        </label>
      </div>
    </div>
  );
}

/** The Wisdawn ID in a scanned Wisdawn account card link (…/connect?h=…, or older …/card?h=…), or null if it isn't one. */
export function handleFromPass(text: string): string | null {
  try {
    const u = new URL(text);
    if (!u.pathname.endsWith("/card") && !u.pathname.endsWith("/connect")) return null;
    const h = (u.searchParams.get("h") ?? "").toLowerCase().replace(/^@/, "");
    return /^[a-z][a-z.-]{2,40}$/.test(h) ? h : null;
  } catch {
    return null;
  }
}
