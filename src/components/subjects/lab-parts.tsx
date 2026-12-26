"use client";

import type { ReactNode } from "react";

/** Shared pieces of the hands-on labs: a labelled slider, the result panel and money in rupees. */
export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function Slider({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show: string }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center justify-between text-small font-bold">
        {label}
        <span className="tabular rounded-full bg-ink-soft px-2.5 py-0.5 text-ink">{show}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--ink)]" />
    </label>
  );
}

export function Result({ children }: { children: ReactNode }) {
  return <div className="rounded-xl bg-[linear-gradient(135deg,var(--ink),color-mix(in_oklab,var(--ink)_60%,#000))] p-4 text-white">{children}</div>;
}
