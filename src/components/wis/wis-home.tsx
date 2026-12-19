"use client";

import { useEffect } from "react";
import { Keyboard, Mic, Sparkles } from "lucide-react";
import { openWis } from "./wis";

const EXAMPLES = [
  ["Go anywhere", "“Wis, go to reels” · “open my classes” · “take me to the ocean”"],
  ["Switch your course", "“Switch to French” · “start the space course” · “learn Python”"],
  ["Change the world", "“Turn into evening” · “make it night” · “dark mode”"],
  ["Time and date, anywhere", "“What time is it in Tokyo?” · “What's the date?”"],
  ["Focus and calm", "“Start a focus timer for 25” · “play calm music”"],
  ["Ask anything", "“What is a black hole?” · “Explain inflation simply”"],
];

/** Wis's page in the menu: what Wis can do and how to call it. Opening the page calls Wis straight away. */
export function WisHome() {
  useEffect(() => {
    const t = window.setTimeout(() => openWis(), 350);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="grid gap-5">
      <section className="glass rounded-3xl p-6 sm:p-8">
        <p className="text-small font-bold text-ink">Your assistant</p>
        <h1 className="font-display text-display font-[750] leading-none">Wis</h1>
        <p className="mt-2 max-w-[60ch] text-lead font-semibold text-fg-2">
          Wis stays out of sight until you need it. Call it, say what you want, and it does it or answers, then disappears again.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => openWis()} className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-bold text-white">
            <Sparkles className="size-5" aria-hidden /> Talk to Wis
          </button>
          <span className="inline-flex h-12 items-center gap-2 rounded-xl bg-subtle px-4 text-small font-bold">
            <Keyboard className="size-4" aria-hidden /> Alt + W, anywhere
          </span>
          <span className="inline-flex h-12 items-center gap-2 rounded-xl bg-subtle px-4 text-small font-bold">
            <Mic className="size-4" aria-hidden /> Say “Hey Wis” (turn it on in Wis)
          </span>
        </div>
      </section>
      <ul className="grid gap-3 sm:grid-cols-2">
        {EXAMPLES.map(([t, d]) => (
          <li key={t}>
            <button type="button" onClick={() => openWis(d.split("·")[0].replace(/[“”]/g, "").trim())} className="glass w-full rounded-3xl p-5 text-left">
              <span className="block font-display text-h3 font-[700]">{t}</span>
              <span className="mt-1 block text-small font-semibold text-fg-2">{d}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="text-small text-fg-3">
        “Hey Wis” listens only while it&apos;s switched on, shown by a small glowing dot. Speech is turned into text by your browser (Chrome does this on Google&apos;s servers). Questions are answered by Wisdawn AI when the owner has switched it on; otherwise Wis gives a short encyclopedia summary with its source.
      </p>
    </div>
  );
}
