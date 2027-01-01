"use client";

import type { CSSProperties, ReactNode } from "react";
import { BUDDY_DEMO } from "@/data/wis-buddy-demo";
import { WisBuddy } from "./wis-buddy";

/** One frame of the preview: the widget on a dark aurora background with slowly moving light. */
function Frame({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="wb flex flex-col gap-3">
      <div>
        <h2 className="text-[17px] font-extrabold">{title}</h2>
        <p className="text-small font-semibold text-fg-2">{note}</p>
      </div>
      <div className="relative grid min-h-[640px] place-items-center overflow-hidden rounded-[28px] bg-[radial-gradient(120%_90%_at_20%_0%,#151a3d_0%,#080b1c_55%,#04050d_100%)] p-4 ring-1 ring-white/10">
        <span className="wb-blob opacity-60" style={{ left: "-10%", top: "-8%", width: 320, height: 320, background: "#4F46E5", "--t": "22s", "--dx": "90px", "--dy": "60px" } as CSSProperties} aria-hidden />
        <span className="wb-blob" style={{ right: "-12%", bottom: "-10%", width: 340, height: 340, background: "#7C3AED", "--t": "26s", "--dx": "-70px", "--dy": "-50px" } as CSSProperties} aria-hidden />
        <span className="wb-blob" style={{ right: "20%", top: "30%", width: 200, height: 200, background: "#0EA5E9", "--t": "30s", "--dx": "-40px", "--dy": "80px" } as CSSProperties} aria-hidden />
        <div className="relative">{children}</div>
      </div>
    </section>
  );
}

/** Every state of WIS side by side, for design review. The real widget is the orb at the bottom right. */
export function WisBuddyStates() {
  return (
    <div className="grid gap-6">
      <header className="glass rounded-[28px] p-6">
        <h1 className="font-display text-[30px] font-extrabold leading-tight">WIS, every state</h1>
        <p className="mt-2 max-w-[70ch] font-semibold text-fg-2">
          The learning buddy as designed: closed, welcome, expanded, thinking, speaking and celebrating. The real one is the glowing orb in the corner of every page: open it, tap the orb, try the quick actions. What you ask goes to Wis. The sample lines below are only for this preview.
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
        <Frame title="Closed" note="A glowing orb button in the corner. Hover to make it smile.">
          <WisBuddy view="closed" />
        </Frame>
        <Frame title="Welcome" note="Springs open from the orb. Tap the orb to say hello.">
          <WisBuddy view="welcome" />
        </Frame>
        <Frame title="Expanded" note="Quick actions pop in one by one; the task box glows when you type.">
          <WisBuddy view="expanded" />
        </Frame>
        <Frame title="Thinking" note="The orb pulses, a ring turns around it, the dots bounce.">
          <WisBuddy view="expanded" mood="thinking" lines={BUDDY_DEMO} />
        </Frame>
        <Frame title="Speaking" note="The orb and the sound bars move with the voice.">
          <WisBuddy view="expanded" mood="speaking" />
        </Frame>
        <Frame title="Celebrating" note="Confetti, a jump and a gold glow.">
          <WisBuddy view="expanded" mood="celebrating" />
        </Frame>
      </div>
    </div>
  );
}
