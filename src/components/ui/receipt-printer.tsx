"use client";

/**
 * Receipt printer, in Wisdawn's style: a small navy printer prints the receipt for a real payment, and the paper
 * can be pulled to tear it off. Adapted from "Receipt Printer" by @emiralbayrak038 on 21st.dev (tips removed,
 * Wisdawn colours and wording). Show it only with a payment that Stripe confirmed: it prints what it is given and
 * never makes up an amount.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/cn";

export interface ReceiptLine {
  name: string;
  quantity?: number;
  /** Price of one, in the currency's main unit (e.g. 299 for ₹299). */
  price: number;
}

export interface ReceiptPrinterProps {
  title?: string;
  subtitle?: string;
  /** Printed as given */
  date: string;
  receiptNumber: string;
  /** Right of the receipt number */
  label?: string;
  message?: string;
  items: ReceiptLine[];
  /** Tax already included in the payment, as an amount */
  tax?: number;
  currency: string;
  locale?: string;
  autoPrint?: boolean;
  onTear?: () => void;
  className?: string;
}

type Phase = "idle" | "printing" | "printed" | "torn" | "leaving";

const TEAR = 74;
const HOLD = 0.24;
const REST = { y: 30, r: -2.2 };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const TEETH_DOWN = "conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg)";
const TEETH_UP = "conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg)";

/** The motor: one line, a breath, the next line. */
const LINES = 18;
const feed = (() => {
  const at = [0];
  const times = [0];
  const weight = Array.from({ length: LINES }, (_, i) => 1 + ((i * 7) % 5) * 0.13 + (i === 3 || i === 9 || i === 13 ? 0.9 : 0));
  const sum = weight.reduce((a, b) => a + b, 0);
  let t = 0;
  weight.forEach((w, i) => {
    at.push((i + 1) / LINES, (i + 1) / LINES);
    times.push((t + Math.min(0.62, w * 0.6)) / sum, i === LINES - 1 ? 1 : (t + w) / sum);
    t += w;
  });
  return { at, times };
})();

export function ReceiptPrinter({
  title = "Wisdawn",
  subtitle = "Wisdawn One membership",
  date,
  receiptNumber,
  label = "Paid",
  message = "Thank you for learning with us",
  items,
  tax = 0,
  currency,
  locale,
  autoPrint = true,
  onTear,
  className,
}: ReceiptPrinterProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.35 });
  const [phase, setPhase] = useState<Phase>("idle");
  const now = useRef<Phase>("idle");
  const go = (p: Phase) => {
    now.current = p;
    setPhase(p);
  };

  const money = (v: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(v);
  const seed = [...receiptNumber].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  const subtotal = items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0);
  const total = subtotal + tax;

  const fed = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);
  const fade = useMotionValue(1);
  const grip = useMotionValue(0);
  const paper = useTransform([fed, x, y, r], ([f, dx, dy, deg]: number[]) => `translate(${dx.toFixed(2)}px, calc(${((f - 1) * 100).toFixed(2)}% + ${dy.toFixed(2)}px)) rotate(${deg.toFixed(2)}deg)`);

  const print = useCallback(() => {
    if (now.current !== "idle") return;
    if (reduce) {
      fed.set(1);
      return go("printed");
    }
    go("printing");
    animate(fed, feed.at, { duration: 2, times: feed.times, ease: "linear", onComplete: () => go("printed") });
  }, [fed, reduce]);

  const started = useRef(false);
  useEffect(() => {
    if (!autoPrint || !seen || started.current) return;
    const id = window.setTimeout(() => {
      started.current = true;
      print();
    }, 350);
    return () => window.clearTimeout(id);
  }, [autoPrint, seen, print]);

  const settle = (vx = 0, vy = 0) => {
    const s = reduce ? { duration: 0 } : { type: "spring" as const, duration: 0.55, bounce: 0.24 };
    animate(y, REST.y, { ...s, velocity: vy });
    animate(x, 0, { ...s, velocity: vx });
    animate(r, REST.r, s);
  };
  const tear = () => {
    go("torn");
    if ("vibrate" in navigator) navigator.vibrate?.([8, 14, 12]);
    onTear?.();
  };
  const next = () => {
    go("leaving");
    const out = { duration: reduce ? 0.12 : 0.24, ease: [0.4, 0, 0.8, 0.6] as [number, number, number, number] };
    if (!reduce) animate(y, REST.y + 90, out);
    animate(fade, 0, {
      ...out,
      onComplete: () => {
        fed.set(0);
        x.set(0);
        y.set(0);
        r.set(0);
        fade.set(1);
        go("idle");
      },
    });
  };

  const drag = useRef<{ id: number; sx: number; sy: number; bx: number; by: number; dx: number; dy: number; free: boolean; held: number } | null>(null);
  const follow = () => {
    const d = drag.current;
    if (!d) return;
    if (!d.free) {
      y.set(d.dy < 0 ? d.dy * 0.06 : d.dy * HOLD);
      x.set(d.dx * 0.03);
      r.set(clamp(-d.dx * 0.014 * clamp(d.dy / TEAR, 0, 1), -2.4, 2.4));
    } else {
      const g = grip.get();
      y.set(d.by + d.dy - g * d.held);
      x.set(d.bx + d.dx * (1 - g * 0.97));
      r.set(clamp(d.dx * 0.035, -9, 9) * (1 - g) + r.get() * g);
    }
  };
  useMotionValueEvent(grip, "change", follow);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((phase !== "printed" && phase !== "torn") || drag.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    [x, y, r].forEach((m) => m.stop());
    grip.stop();
    grip.set(0);
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: x.get(), by: phase === "torn" ? y.get() : 0, dx: 0, dy: 0, free: phase === "torn", held: 0 };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.sx;
    d.dy = e.clientY - d.sy;
    if (!d.free && d.dy > TEAR) {
      d.held = d.dy * (1 - HOLD);
      d.free = true;
      grip.set(1);
      if (reduce) grip.set(0);
      else animate(grip, 0, { type: "spring", duration: 0.32, bounce: 0.2 });
      tear();
    }
    follow();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    grip.stop();
    if (d.free) return settle(x.getVelocity(), y.getVelocity());
    const s = { type: "spring" as const, duration: 0.4, bounce: 0.3 };
    animate(y, 0, s);
    animate(x, 0, s);
    animate(r, 0, s);
  };

  const action = { idle: "Print receipt", printing: "Printing", printed: "Tear off", torn: "Print again", leaving: "Print again" }[phase];
  const press = () => {
    if (phase === "idle") print();
    else if (phase === "printed") {
      tear();
      settle(0, 260);
    } else if (phase === "torn") next();
  };
  const status = { idle: "Ready", printing: "Printing", printed: "Pull to tear", torn: "Thank you", leaving: "Ready" }[phase];
  const out = phase === "printed" || phase === "torn";
  const cut = phase === "torn" || phase === "leaving";
  const rule = "my-3 border-t border-dashed border-[#1b2240]/35";
  const line = "flex justify-between gap-4";

  return (
    <div ref={root} className={cn("relative w-full max-w-[340px] select-none pb-10", className)}>
      <motion.div
        className="relative rounded-[30px] bg-[linear-gradient(180deg,#3047e0,#1b2a9e_46%,#0e1550)] p-4 pb-9 text-[#e8edff] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.38),inset_0_-3px_6px_rgba(0,0,0,0.4),0_30px_44px_-24px_rgba(10,16,70,0.85)]"
        animate={{ y: phase === "printing" && !reduce ? [0, 0.7, 0, 0.5, 0] : 0 }}
        transition={phase === "printing" ? { duration: 0.22, repeat: Infinity, ease: "linear" } : { duration: 0.1 }}
      >
        <div className="flex h-[74px] items-center justify-between rounded-[18px] bg-[#070b2c] px-4 shadow-[inset_0_2px_7px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.16)]">
          <div>
            <p className="text-[12.5px] text-[#a9b6ec]">Paid</p>
            <p className="text-[27px] font-semibold leading-8 tracking-[-0.035em] tabular-nums text-[#e3e9ff]">{money(total)}</p>
          </div>
          <p role="status" className="flex items-center gap-2 text-[13px] text-[#a9b6ec]">
            {status}
            <span aria-hidden className={cn("size-2 rounded-full transition-[background-color,box-shadow] duration-200", phase === "printing" ? "animate-pulse bg-[#ffc14d] shadow-[0_0_8px_#ffc14d]" : "bg-[#7fa2ff] shadow-[0_0_8px_#7fa2ff]")} />
          </p>
        </div>
        <p className="mt-3 rounded-[12px] bg-[#0f1a6a] px-3 py-2.5 text-[13px] font-semibold text-[#cdd6ff] shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
          {subtitle} · {label}
        </p>
        <button
          type="button"
          onClick={press}
          aria-disabled={phase === "printing" || phase === "leaving"}
          className={cn(
            "relative mt-3 h-[50px] w-full overflow-hidden rounded-[15px] bg-[linear-gradient(180deg,#ffffff,#e4e9ff)] text-[15.5px] font-semibold tracking-[-0.015em] text-[#1b2a9e] shadow-[inset_0_1px_0_#fff,0_3px_0_#0a1150,0_10px_16px_-6px_rgba(0,0,0,0.5)] outline-none transition-[transform,box-shadow] duration-100 active:translate-y-[2px] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1b2a9e]",
            phase === "printing" && "cursor-default",
          )}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={action}
              className={cn("absolute inset-0 grid place-items-center", phase === "printing" && "text-[#1b2a9e]/65")}
              initial={{ opacity: 0, y: reduce ? 0 : 10, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: reduce ? 0 : -10, filter: "blur(3px)" }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            >
              {action}
            </motion.span>
          </AnimatePresence>
        </button>
        <div aria-hidden className="absolute inset-x-6 bottom-[13px] h-[11px] rounded-full bg-[#03061c] shadow-[inset_0_2px_4px_#000,0_1px_0_rgba(255,255,255,0.22)]">
          {cut && <span className="absolute inset-x-[15px] top-[5px] h-[8px] bg-[#eef1fb]" style={{ mask: `${TEETH_DOWN} 50%/9px 100%`, WebkitMask: `${TEETH_DOWN} 50%/9px 100%` }} />}
        </div>
      </motion.div>

      <div className="relative -mt-[19px] px-[39px]" style={{ clipPath: "inset(0 -80px -260px -80px)" }}>
        <motion.div
          role="group"
          aria-label={`Receipt ${receiptNumber}`}
          aria-hidden={!out}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ transform: paper, opacity: fade, transformOrigin: "50% 0%" }}
          className={cn("will-change-transform", out && "cursor-grab active:cursor-grabbing", phase === "printed" ? "touch-none" : "touch-pan-y")}
        >
          <div className="[filter:drop-shadow(0_1px_1px_rgba(10,16,60,0.2))_drop-shadow(0_16px_16px_rgba(10,16,60,0.2))]">
            {!cut && <span aria-hidden className="absolute inset-x-0 -top-12 h-[49px] bg-[#eef1fb]" />}
            <div
              className="relative bg-[linear-gradient(180deg,#eef1fb,#ffffff_40%,#f4f6fd)] px-5 pb-8 pt-7 font-mono text-[12px] leading-[19px] text-[#1b2240]"
              style={
                cut
                  ? { mask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`, WebkitMask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x` }
                  : { mask: `${TEETH_DOWN} 50%/9px 100%`, WebkitMask: `${TEETH_DOWN} 50%/9px 100%` }
              }
            >
              <p className="text-center font-brand text-[21px] font-bold leading-6 tracking-[-0.02em] text-[#1b2a9e]">{title}</p>
              <p className="mt-0.5 text-center">{subtitle}</p>
              <div className={rule} />
              <p className={line}>
                <span>Receipt {receiptNumber}</span>
                <span>{label}</span>
              </p>
              <p>{date}</p>
              <div className={rule} />
              {items.map((i) => (
                <p key={i.name} className={line}>
                  <span className="truncate">
                    {i.quantity ?? 1} {i.name}
                  </span>
                  <span className="tabular-nums">{money(i.price * (i.quantity ?? 1))}</span>
                </p>
              ))}
              <div className={rule} />
              {tax > 0 ? (
                <>
                  <p className={line}>
                    <span>Subtotal</span>
                    <span className="tabular-nums">{money(subtotal)}</span>
                  </p>
                  <p className={line}>
                    <span>Tax</span>
                    <span className="tabular-nums">{money(tax)}</span>
                  </p>
                </>
              ) : null}
              <p className={cn(line, "mt-1.5 text-[17px] font-bold leading-6")}>
                <span>Total</span>
                <span className="tabular-nums tracking-[-0.03em]">{money(total)}</span>
              </p>
              <svg viewBox="0 0 220 34" preserveAspectRatio="none" className="mt-4 h-[34px] w-full" aria-hidden>
                {Array.from({ length: 55 }, (_, i) => (
                  <rect key={i} x={i * 4} width={[1.3, 2.6, 1.3, 3.2, 0, 2][(i * 13 + seed + ((i * i) % 7)) % 6]} height={34} fill="#1b2240" />
                ))}
              </svg>
              <p className="mt-2 text-center">{message}</p>
            </div>
          </div>
        </motion.div>
        <span aria-hidden className={cn("pointer-events-none absolute inset-x-[39px] top-0 h-[18px] bg-[linear-gradient(180deg,rgba(10,16,60,0.42),rgba(10,16,60,0))] transition-opacity duration-150", (phase === "idle" || cut) && "opacity-0")} />
      </div>
    </div>
  );
}

export default ReceiptPrinter;
