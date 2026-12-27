"use client";

import { useState } from "react";
import { Check, Copy, IdCard } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * A Wisdawn ID, shown the same way everywhere it matters: a blue ID badge, the label, then the ID itself with the
 * person's name part strong and the two Wisdawn words in brand blue (no "@"). Optionally with a copy button.
 */
export function WisdawnIdChip({ id, placeholder = "Your Wisdawn ID appears here", copy = false, tone = "light", className, label = "Wisdawn ID" }: { id?: string | null; placeholder?: string; copy?: boolean; tone?: "light" | "dark"; className?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const dot = id ? id.indexOf(".") : -1;
  const name = id && dot > 0 ? id.slice(0, dot) : id;
  const words = id && dot > 0 ? id.slice(dot) : "";
  const doCopy = async () => {
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {}
  };
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border px-3 py-2.5",
        dark ? "border-white/15 bg-white/10 text-white" : "border-[#cfd8ff] bg-[linear-gradient(135deg,#f5f7ff,#eaf0ff)] text-[#121a5c] dark:border-white/12 dark:bg-[linear-gradient(135deg,rgb(53_82_240/0.16),rgb(18_26_92/0.35))] dark:text-white",
        className,
      )}
      aria-live="polite"
    >
      <span className="glass-icon size-10 rounded-xl" style={{ ["--h" as string]: 222 }} aria-hidden>
        <IdCard className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-caption font-bold", dark ? "text-white/65" : "text-[#4a55a2] dark:text-white/65")}>{label}</span>
        {id ? (
          <span className="block truncate font-display text-[1.15rem] font-[700] leading-tight tracking-[-0.01em]">
            {name}
            <span className={cn("font-[600]", dark ? "text-[#9fb4ff]" : "text-[#3552f0] dark:text-[#9fb4ff]")}>{words}</span>
          </span>
        ) : (
          <span className={cn("block truncate text-small font-semibold", dark ? "text-white/55" : "text-fg-3")}>{placeholder}</span>
        )}
      </span>
      {copy && id ? (
        <button
          type="button"
          onClick={doCopy}
          aria-label={copied ? "Wisdawn ID copied" : "Copy Wisdawn ID"}
          className={cn("grid size-9 shrink-0 place-items-center rounded-full transition-colors", dark ? "bg-white/12 hover:bg-white/20" : "bg-white/80 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20")}
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        </button>
      ) : null}
    </div>
  );
}

/** The ID as two-tone text (name part, then the two Wisdawn words in a lighter blue), for headings and cards. */
export function IdText({ id, wordsClass = "text-[#9fb4ff]" }: { id: string; wordsClass?: string }) {
  const dot = id.indexOf(".");
  if (dot <= 0) return <>{id}</>;
  return (
    <>
      {id.slice(0, dot)}
      <span className={cn("font-[600]", wordsClass)}>{id.slice(dot)}</span>
    </>
  );
}
