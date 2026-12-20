"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, Mail, Share2 } from "lucide-react";
import { Dialog } from "@/components/ui/overlays";

/** What to share: a line of text, a link, and the picture drawn for it. */
export type ShareItem = { title: string; big: string; line: string; text: string; url: string; file?: string };

/**
 * Draws a share picture (portrait, 1080 × 1350, the shape social feeds show best): Wisdawn's midnight sky, the
 * big result, a line under it, and the link. Made on the device, nothing uploaded.
 */
async function drawCard(it: ShareItem): Promise<Blob> {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1350;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 1080, 1350);
  bg.addColorStop(0, "#0b1240");
  bg.addColorStop(0.55, "#1f2fa8");
  bg.addColorStop(1, "#5a3fd6");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1080, 1350);
  // Stars and a soft glow.
  let s = 11;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 120; i++) {
    g.globalAlpha = 0.25 + r() * 0.6;
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(r() * 1080, r() * 760, r() * 2.2, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const glow = g.createRadialGradient(540, 620, 40, 540, 620, 560);
  glow.addColorStop(0, "rgba(150,180,255,0.45)");
  glow.addColorStop(1, "rgba(150,180,255,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 1080, 1350);
  const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  g.textAlign = "center";
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.font = `700 44px ${font}`;
  g.fillText("Wisdawn", 540, 150);
  g.fillStyle = "#fff";
  // The big line shrinks until it fits inside the card with a margin on each side.
  let size = it.big.length > 10 ? 120 : 190;
  g.font = `800 ${size}px ${font}`;
  while (size > 48 && g.measureText(it.big).width > 920) {
    size -= 6;
    g.font = `800 ${size}px ${font}`;
  }
  g.fillText(it.big, 540, 660);
  const wrap = (text: string, y: number, size: number, weight: number, alpha: number) => {
    g.font = `${weight} ${size}px ${font}`;
    g.fillStyle = `rgba(255,255,255,${alpha})`;
    const words = text.split(" ");
    let line = "";
    let yy = y;
    for (const w of words) {
      const t = line ? `${line} ${w}` : w;
      if (g.measureText(t).width > 880 && line) {
        g.fillText(line, 540, yy);
        line = w;
        yy += size * 1.3;
      } else line = t;
    }
    g.fillText(line, 540, yy);
  };
  wrap(it.title, 820, 58, 800, 1);
  wrap(it.line, 920, 40, 600, 0.82);
  g.font = `700 34px ${font}`;
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.fillText(it.url.replace(/^https?:\/\//, "").split("?")[0], 540, 1260);
  return new Promise((ok) => c.toBlob((b) => ok(b!), "image/png"));
}

/**
 * The share sheet: the device's own share (with the picture) where it exists, then WhatsApp, X, Facebook, LinkedIn,
 * Telegram and email, saving the picture, or copying the link.
 */
export function ShareSheet({ item, open, onClose }: { item: ShareItem; open: boolean; onClose: () => void }) {
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!open) return;
    let url = "";
    let alive = true;
    void drawCard(item).then((blob) => {
      if (!alive) return;
      url = URL.createObjectURL(blob);
      setImg({ blob, url });
    });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [open, item]);
  const enc = encodeURIComponent;
  const msg = `${item.text} ${item.url}`;
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${enc(msg)}` },
    { name: "X", href: `https://x.com/intent/post?text=${enc(item.text)}&url=${enc(item.url)}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(item.url)}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(item.url)}` },
    { name: "Telegram", href: `https://t.me/share/url?url=${enc(item.url)}&text=${enc(item.text)}` },
  ];
  const native = async () => {
    try {
      const file = img ? new File([img.blob], item.file ?? "wisdawn.png", { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: item.title, text: msg });
      else await navigator.share({ title: item.title, text: item.text, url: item.url });
    } catch {
      /* closed */
    }
  };
  return (
    <Dialog open={open} onClose={onClose} title="Share" description={item.title}>
      <div className="grid gap-4">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element -- a picture drawn on this device
          <img src={img.url} alt={`${item.title}: ${item.big}`} className="mx-auto max-h-[42vh] rounded-2xl shadow-lg" />
        ) : (
          <div className="mx-auto aspect-[4/5] h-[42vh] animate-pulse rounded-2xl bg-subtle" />
        )}
        {typeof navigator !== "undefined" && "share" in navigator ? (
          <button type="button" onClick={() => void native()} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1f2fa8] font-bold text-white">
            <Share2 className="size-5" aria-hidden /> Share
          </button>
        ) : null}
        <div className="grid grid-cols-5 gap-2">
          {links.map((l) => (
            <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="grid h-11 place-items-center rounded-2xl bg-subtle text-caption font-bold hover:bg-muted">{l.name}</a>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {img ? (
            <a href={img.url} download={item.file ?? "wisdawn.png"} className="inline-flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold"><Download className="size-4" aria-hidden /> Save picture</a>
          ) : null}
          <button type="button" onClick={async () => { await navigator.clipboard.writeText(item.url).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600); }} className="inline-flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold">
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copied ? "Copied" : "Copy link"}
          </button>
          <a href={`mailto:?subject=${enc(item.title)}&body=${enc(msg)}`} className="inline-flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold"><Mail className="size-4" aria-hidden /> Email</a>
        </div>
      </div>
    </Dialog>
  );
}
