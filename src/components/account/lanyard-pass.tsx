"use client";

import { fitScale } from "@/lib/fit-text";
import type { CSSProperties } from "react";
import LanyardBadge from "@/components/ui/lanyard-badge";
import { PersonAvatar } from "@/components/art/avatar";
import { Emblem } from "@/components/art/brand";
import { QrMark, SealChip, type PassData } from "./wisdawn-pass";
import { Nfc } from "lucide-react";

/**
 * The Wisdawn account card, worn on a lanyard: the Lanyard Badge (strap physics, swing, spin and flip kept exactly as
 * designed) with Wisdawn's own faces. Front: the person, their Wisdawn ID, their Score and a small scan code.
 * Back: a large scan code printed straight on the card, the avatar in its centre, to add them, chat, call or join
 * their meeting. Drag to swing it, flick to spin it, tap to turn it over.
 */
export function LanyardPass({ data, height = "600px", cardWidth = 230 }: { data: PassData; height?: string; cardWidth?: number }) {
  const s = cardWidth / 240;
  const px = (n: number) => `${n * s}px`;
  // The badge's own "Show back" button reads these theme colours.
  const theme = {
    "--color-border": "var(--line)",
    "--color-background": "var(--elevated)",
    "--color-foreground": "var(--fg)",
    "--color-muted": "var(--subtle)",
    "--color-primary": "#2234b8",
  } as CSSProperties;

  const front = (
    <div className="relative h-full w-full overflow-hidden text-white" style={{ background: "radial-gradient(120% 70% at 85% 0%, #3d52e6 0%, transparent 60%), radial-gradient(90% 60% at 0% 100%, #5b3fd8 0%, transparent 65%), linear-gradient(165deg, #1b2a9e 0%, #121a5c 55%, #0b1040 100%)" }}>
      {/* fine guilloche rings, the security print of an ID card */}
      <svg viewBox="0 0 240 360" className="absolute inset-0 size-full" aria-hidden>
        <g fill="none" stroke="#f3d48b" strokeOpacity=".10" strokeWidth=".6">
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx="200" cy="70" r={30 + i * 11} />
          ))}
        </g>
        <g fill="none" stroke="#c9b6ff" strokeOpacity=".12" strokeWidth=".5">
          {Array.from({ length: 10 }, (_, i) => (
            <circle key={i} cx="20" cy="330" r={20 + i * 12} />
          ))}
        </g>
      </svg>
      <div className="absolute inset-x-0 flex items-center justify-between" style={{ top: px(26), paddingInline: px(18) }}>
        <span className="flex items-center gap-1.5">
          <Emblem size={18 * s} glow={false} />
          <span className="font-display font-[700] tracking-[0.16em]" style={{ fontSize: px(11) }}>WISDAWN</span>
        </span>
        <span className="rounded-full bg-white/12 font-extrabold tracking-[0.18em] text-[#f3d48b] ring-1 ring-white/20" style={{ fontSize: px(7.5), padding: `${px(3)} ${px(7)}` }}>ACCOUNT</span>
      </div>
      <div className="absolute inset-x-0 grid justify-items-center text-center" style={{ top: px(64), paddingInline: px(16) }}>
        <span className="rounded-full p-[3px]" style={{ background: "conic-gradient(from 210deg, #f3d48b, #c9b6ff, #6ff3c4, #f3d48b)" }}>
          <span className="block overflow-hidden rounded-full bg-[#0b1040]">
            <PersonAvatar name={data.name} look={data.look} size={96 * s} />
          </span>
        </span>
        <span className="mt-2 block max-w-full truncate font-display font-[700] leading-tight" style={{ fontSize: px(21 * fitScale(data.name, 13)) }}>{data.name}</span>
        <span className="block max-w-full truncate font-bold text-[#d9ccff]" style={{ fontSize: px(11.5 * fitScale(data.handle ? `@${data.handle}` : "", 24)) }}>{data.handle ? `@${data.handle}` : "Wisdawn account"}</span>
        <span className="mt-0.5 block max-w-full truncate font-semibold text-white/65" style={{ fontSize: px(8.5) }}>
          {data.country ? `${data.country} · ` : ""}since {data.since}
        </span>
      </div>
      <div className="absolute inset-x-0 flex items-end justify-between" style={{ bottom: px(16), paddingInline: px(16) }}>
        <span className="grid gap-1">
          {typeof data.score === "number" ? (
            <span className="grid rounded-xl bg-white/12 ring-1 ring-white/20" style={{ padding: `${px(4)} ${px(8)}` }}>
              <span className="font-extrabold tracking-[0.18em] text-[#f3d48b]" style={{ fontSize: px(6.5) }}>SCORE</span>
              <span className="font-display font-[700] leading-none tabular-nums" style={{ fontSize: px(17) }}>{data.score}</span>
            </span>
          ) : (
            <span style={{ transform: `scale(${0.72 * s})`, transformOrigin: "0 100%" }}>
              <SealChip />
            </span>
          )}
          <span className="font-mono font-bold tracking-[0.16em] text-white/55" style={{ fontSize: px(7) }}>{data.serial}</span>
        </span>
        {/* The scan codes live on the back only; the front shows where to connect. */}
        <span className="grid justify-items-end gap-1 text-right">
          <Nfc className="text-[#f3d48b]" style={{ width: px(22), height: px(22) }} aria-hidden />
          <span className="font-bold leading-tight text-white/70" style={{ fontSize: px(7) }}>Turn over<br />to connect</span>
        </span>
      </div>
    </div>
  );

  const back = (
    <div className="relative h-full w-full overflow-hidden" style={{ background: "radial-gradient(120% 80% at 0% 0%, #ffffff, transparent 60%), radial-gradient(110% 80% at 100% 100%, #dfe4ff, transparent 65%), linear-gradient(160deg, #f7f6ff, #e9ecff 55%, #f3efff)" }}>
      <div className="absolute inset-x-0 grid justify-items-center text-center text-[#121a5c]" style={{ top: px(34), paddingInline: px(18) }}>
        <span className="font-extrabold tracking-[0.22em] text-[#2234b8]" style={{ fontSize: px(8) }}>SCAN TO CONNECT</span>
        {/* Two scan codes printed straight on the card: one adds me as a friend, one opens WisTalk with me. */}
        <span className="mt-3 grid w-full grid-cols-2" style={{ gap: px(10) }}>
          {(
            [
              [data.link, "Add me"],
              [data.talkLink ?? data.link, "WisTalk me"],
            ] as const
          ).map(([link, label]) => (
            <span key={label} className="grid justify-items-center" style={{ gap: px(4) }}>
              <span className="block w-full rounded-[10px] bg-white shadow-[0_6px_16px_-10px_rgb(18_26_92/0.5)]" style={{ padding: px(4) }}>
                <QrMark text={link} name={data.name} look={data.look} plate={false} className="w-full" />
              </span>
              <span className="font-extrabold tracking-[0.12em] text-[#121a5c]/80" style={{ fontSize: px(7.5) }}>{label.toUpperCase()}</span>
            </span>
          ))}
        </span>
        <span className="mt-3 block max-w-full truncate font-display font-[700]" style={{ fontSize: px(17 * fitScale(data.handle ? `@${data.handle}` : data.name, 15)) }}>{data.handle ? `@${data.handle}` : data.name}</span>
        <span className="block font-semibold text-[#121a5c]/65" style={{ fontSize: px(9) }}>Chat, call and meet on WisTalk</span>
      </div>
      <div className="absolute inset-x-0 text-center" style={{ bottom: px(18), paddingInline: px(18) }}>
        <span className="block truncate font-serif-book italic text-[#121a5c]/85" style={{ fontSize: px(16 * fitScale(data.name, 17)) }}>{data.name}</span>
        <span className="mt-0.5 block border-t border-[#121a5c]/15 pt-1 font-mono tracking-[0.2em] text-[#121a5c]/50" style={{ fontSize: px(7.5) }}>{data.serial}</span>
      </div>
    </div>
  );

  return (
    <div className="w-full" style={theme}>
      <LanyardBadge
        front={front}
        back={back}
        strapText="learn · create · connect"
        strapLabel="WISDAWN ACCOUNT"
        strapColor="#121a5c"
        inkColor="#f3d48b"
        cardWidth={cardWidth}
        height={height}
        flipButton={false}
        className="rounded-[28px]"
      />
    </div>
  );
}
