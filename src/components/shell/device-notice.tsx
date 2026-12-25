"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Laptop, Tablet } from "lucide-react";

/**
 * Wisdawn does not work on phones. On a phone (a touch screen whose shorter side is under 600px, so tablets and
 * foldables opened flat still work) this screen covers the app and cannot be dismissed. It says so plainly and
 * offers the link to open on a tablet or computer.
 */
export function DeviceNotice() {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const check = () => {
      try {
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        const side = Math.min(window.screen.width, window.screen.height);
        setShow(coarse && side < 600);
      } catch {}
    };
    const t = window.setTimeout(check, 0);
    window.addEventListener("resize", check);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", check);
    };
  }, []);

  useEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [show]);

  if (!show) return null;
  const link = typeof window !== "undefined" ? window.location.origin : "";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {}
  };

  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="device-notice-title" aria-describedby="device-notice-text" className="fixed inset-0 z-[200] grid place-items-center bg-[#070920]/90 p-5 backdrop-blur-md">
      <div className="glass w-full max-w-sm rounded-[28px] p-6 text-center">
        <div className="mx-auto flex w-fit items-center gap-3 text-ink" aria-hidden>
          <Tablet className="size-8" />
          <Laptop className="size-9" />
        </div>
        <h2 id="device-notice-title" className="mt-3 font-display text-h3 font-[700]">
          Wisdawn doesn’t work on phones
        </h2>
        <p id="device-notice-text" className="mt-2 text-small font-semibold text-fg-2">
          Open Wisdawn on a tablet, laptop or desktop computer. Lessons, the 3D worlds and live classes need the bigger screen.
        </p>
        <p className="mt-3 break-all text-small font-bold text-fg">{link.replace(/^https?:\/\//, "")}</p>
        <button type="button" onClick={copy} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand text-small font-bold text-white">
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Link copied" : "Copy the link"}
        </button>
      </div>
    </div>
  );
}
