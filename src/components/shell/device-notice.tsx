"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Laptop, Tablet } from "lucide-react";

/**
 * Wisdawn does not work on phones. On a phone (a touch screen whose shorter side is under 600px, so tablets and
 * foldables opened flat still work) this screen covers the app and cannot be dismissed. It says so plainly.
 */
export function DeviceNotice() {
  const [show, setShow] = useState(false);
  // checked again on every page change, so moving inside the app can't slip past it
  const pathname = usePathname();

  useEffect(() => {
    const check = () => {
      try {
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        const side = Math.min(window.screen.width, window.screen.height);
        // A scanned account card (/connect) opens on phones too: that's where people scan it.
        setShow(coarse && side < 600 && !(pathname ?? window.location.pathname).startsWith("/connect"));
      } catch {}
    };
    const t = window.setTimeout(check, 0);
    window.addEventListener("resize", check);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", check);
    };
  }, [pathname]);

  // The notice fills the part of the page the phone actually shows (a wide page can make the browser's layout wider
  // than the screen, which would push a plain full-screen cover off to one side).
  const [view, setView] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const vv = window.visualViewport;
    const fit = () => setView(vv ? { x: vv.offsetLeft, y: vv.offsetTop, w: vv.width, h: vv.height } : null);
    fit();
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    return () => {
      root.style.overflow = before;
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
    };
  }, [show]);

  if (!show) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="device-notice-title"
      aria-describedby="device-notice-text"
      className="fixed inset-0 z-[200] grid place-items-center bg-[#070920]/90 p-5 backdrop-blur-md"
      style={view ? { left: view.x, top: view.y, width: view.w, height: view.h, right: "auto", bottom: "auto" } : undefined}
    >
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
      </div>
    </div>
  );
}
