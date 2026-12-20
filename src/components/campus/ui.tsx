"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Campus building blocks: one panel style, one icon tile, one button style, used by every Campus view. */
export function Pane({ title, action, children, className, id }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("glass rounded-[26px] p-5 sm:p-6", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-h3 font-[700]">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Tile({ icon: Icon, size = 40, className }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; size?: number; className?: string }) {
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_6px_16px_-8px_rgb(18_26_92/0.8)]", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Icon className="size-[52%]" strokeWidth={2.1} />
    </span>
  );
}

export function Btn({ children, onClick, kind = "primary", disabled, className, type = "button", label }: { children: ReactNode; onClick?: () => void; kind?: "primary" | "quiet" | "danger"; disabled?: boolean; className?: string; type?: "button" | "submit"; label?: string }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-small font-bold transition-[transform,background-color] active:scale-[0.97] disabled:opacity-40",
        kind === "primary" && "bg-[#1f2fa8] text-white shadow-[0_10px_24px_-12px_rgb(31_47_168/0.9)] hover:bg-[#2638c4]",
        kind === "quiet" && "bg-subtle text-fg hover:bg-muted",
        kind === "danger" && "bg-bad/10 text-bad hover:bg-bad/15",
        className,
      )}
    >
      {children}
    </button>
  );
}

export const field = "h-11 w-full rounded-xl border border-line bg-elevated/80 px-3 font-semibold outline-none focus:border-ink";

export function Empty({ icon, title, body, children }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: string; body: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-2xl bg-subtle/60 px-5 py-8 text-center">
      <Tile icon={icon} size={48} />
      <p className="font-display text-h3 font-[700]">{title}</p>
      <p className="max-w-[46ch] text-small font-semibold text-fg-2">{body}</p>
      {children ? <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}

export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10", className)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <div className="h-full rounded-full bg-[linear-gradient(90deg,#2234b8,#4f6bff)] transition-[width] duration-500" style={{ width: `${value}%` }} />
    </div>
  );
}
