"use client";

import { useEffect, useState } from "react";
import { Laptop, Tablet } from "lucide-react";

const KEY = "wisdawn-phone-ok";

/**
 * Wisdawn is made for tablets and computers. On a phone-sized touch screen it says so once, plainly, and lets the
 * person carry on anyway (some will only have a phone); the choice is remembered on the device.
 */
export function DeviceNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const phone = window.matchMedia("(max-width: 599px) and (pointer: coarse)").matches;
        setShow(phone && localStorage.getItem(KEY) !== "1");
      } catch {}
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  if (!show) return null;
  const ok = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setShow(false);
  };
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="device-notice-title" className="fixed inset-0 z-[120] grid place-items-center bg-[#070920]/80 p-5 backdrop-blur-md">
      <div className="glass w-full max-w-sm rounded-[28px] p-6 text-center">
        <div className="mx-auto flex w-fit items-center gap-3 text-ink" aria-hidden>
          <Tablet className="size-8" />
          <Laptop className="size-9" />
        </div>
        <h2 id="device-notice-title" className="mt-3 font-display text-h3 font-[700]">
          Made for tablets and computers
        </h2>
        <p className="mt-2 text-small font-semibold text-fg-2">
          Wisdawn is designed for iPad and other tablets, laptops and desktops, where lessons, the 3D worlds and live classes have room to work. Open it there for the full experience. You can also install it from your browser&apos;s menu.
        </p>
        <button type="button" onClick={ok} className="mt-5 h-11 w-full rounded-full bg-brand text-small font-bold text-white">
          Continue on this phone
        </button>
      </div>
    </div>
  );
}
