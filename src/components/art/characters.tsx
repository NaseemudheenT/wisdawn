"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/cn";

/**
 * The Wisdawn family, three original characters who guide learners of every age:
 * Sunny, a little morning sun who cheers you on; Leo, a royal lion from Trafalgar Square
 * who explains the rules; and Biscuit, a playful corgi who loves practice and streaks.
 */
export type CharacterId = "sunny" | "leo" | "biscuit";

export const characters: Record<CharacterId, { name: string; role: string; voice: { pitch: number; rate: number } }> = {
  sunny: { name: "Sunny", role: "your cheerleader", voice: { pitch: 1.35, rate: 0.95 } },
  leo: { name: "Leo", role: "your teacher", voice: { pitch: 0.8, rate: 0.86 } },
  biscuit: { name: "Biscuit", role: "your practice buddy", voice: { pitch: 1.15, rate: 1.02 } },
};

function Sunny() {
  return (
    <g>
      <defs>
        <radialGradient id="ch-sun" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.6" stopColor="#ffc43a" />
          <stop offset="1" stopColor="#f59a0c" />
        </radialGradient>
      </defs>
      {Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2).map((a) => (
        <path key={a} d={`M${50 + Math.cos(a) * 34} ${54 + Math.sin(a) * 34} L${50 + Math.cos(a + 0.13) * 44} ${54 + Math.sin(a + 0.13) * 44} L${50 + Math.cos(a - 0.13) * 44} ${54 + Math.sin(a - 0.13) * 44} Z`} fill="#ffb71c" />
      ))}
      <circle cx="50" cy="54" r="32" fill="url(#ch-sun)" />
      <ellipse cx="38" cy="50" rx="4" ry="5.2" fill="#3a2108" />
      <ellipse cx="62" cy="50" rx="4" ry="5.2" fill="#3a2108" />
      <circle cx="39.4" cy="48.2" r="1.5" fill="#fff" />
      <circle cx="63.4" cy="48.2" r="1.5" fill="#fff" />
      <ellipse cx="31" cy="61" rx="5" ry="3" fill="#ff8a3c" opacity="0.55" />
      <ellipse cx="69" cy="61" rx="5" ry="3" fill="#ff8a3c" opacity="0.55" />
      <path d="M40 62 Q50 72 60 62 Q50 67 40 62 Z" fill="#7a3a10" />
    </g>
  );
}

function Leo() {
  return (
    <g>
      <defs>
        <radialGradient id="ch-mane" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#d9822b" />
          <stop offset="1" stopColor="#9a4f12" />
        </radialGradient>
      </defs>
      <path d="M50 14 C74 14 92 32 90 56 C88 80 70 94 50 94 C30 94 12 80 10 56 C8 32 26 14 50 14 Z" fill="url(#ch-mane)" />
      {Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2).map((a) => (
        <circle key={a} cx={50 + Math.cos(a) * 38} cy={56 + Math.sin(a) * 37} r="8" fill="#b4621b" />
      ))}
      <ellipse cx="50" cy="58" rx="27" ry="28" fill="#f3c06b" />
      <circle cx="28" cy="36" r="7" fill="#f3c06b" />
      <circle cx="72" cy="36" r="7" fill="#f3c06b" />
      <ellipse cx="40" cy="52" rx="3.6" ry="4.6" fill="#2a1606" />
      <ellipse cx="60" cy="52" rx="3.6" ry="4.6" fill="#2a1606" />
      <circle cx="41.2" cy="50.6" r="1.3" fill="#fff" />
      <circle cx="61.2" cy="50.6" r="1.3" fill="#fff" />
      <path d="M36 45 Q40 42 44 45 M56 45 Q60 42 64 45" stroke="#7a4310" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="50" cy="68" rx="12" ry="9" fill="#fbe0ad" />
      <path d="M45 62 Q50 59 55 62 L50 67 Z" fill="#4a2508" />
      <path d="M50 67 V70 M44 71 Q50 76 56 71" stroke="#4a2508" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* a small gold crown */}
      <path d="M36 22 L39 10 L45 17 L50 6 L55 17 L61 10 L64 22 Z" fill="#ffd34d" stroke="#b8862a" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="50" cy="6" r="2" fill="#fff1b8" />
    </g>
  );
}

function Biscuit() {
  return (
    <g>
      <path d="M20 40 L28 8 L44 30 Z" fill="#e08a3c" />
      <path d="M80 40 L72 8 L56 30 Z" fill="#e08a3c" />
      <path d="M25 34 L29 16 L38 30 Z M75 34 L71 16 L62 30 Z" fill="#ffc6a0" />
      <path d="M50 22 C74 22 86 40 84 60 C82 80 68 92 50 92 C32 92 18 80 16 60 C14 40 26 22 50 22 Z" fill="#e8964a" />
      <path d="M50 40 C42 40 38 50 38 58 C38 74 44 90 50 92 C56 90 62 74 62 58 C62 50 58 40 50 40 Z" fill="#fff6ec" />
      <path d="M30 70 C34 84 44 92 50 92 C56 92 66 84 70 70 C64 78 56 82 50 82 C44 82 36 78 30 70 Z" fill="#fff6ec" />
      <ellipse cx="38" cy="54" rx="4" ry="5" fill="#2a1606" />
      <ellipse cx="62" cy="54" rx="4" ry="5" fill="#2a1606" />
      <circle cx="39.4" cy="52.4" r="1.4" fill="#fff" />
      <circle cx="63.4" cy="52.4" r="1.4" fill="#fff" />
      <ellipse cx="50" cy="66" rx="6" ry="4.4" fill="#2a1606" />
      <path d="M44 72 Q50 78 56 72" stroke="#2a1606" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M47 76 Q50 84 53 76 Z" fill="#ff7a8a" />
      <ellipse cx="30" cy="66" rx="5" ry="3" fill="#ff9a7a" opacity="0.45" />
      <ellipse cx="70" cy="66" rx="5" ry="3" fill="#ff9a7a" opacity="0.45" />
    </g>
  );
}

const ART: Record<CharacterId, () => React.ReactElement> = { sunny: Sunny, leo: Leo, biscuit: Biscuit };

export function Character({ id, size = 96, className }: { id: CharacterId; size?: number; className?: string }) {
  const Art = ART[id];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={cn("shrink-0 overflow-visible drop-shadow-[0_8px_14px_rgb(0_0_0/0.25)]", className)} role="img" aria-label={characters[id].name}>
      <Art />
    </svg>
  );
}

/** A character with a speech bubble; tap the speaker to hear them say it. */
export function CharacterSays({ id, text, size = 84, className }: { id: CharacterId; text: string; size?: number; className?: string }) {
  const c = characters[id];
  const [talking, setTalking] = useState(false);
  return (
    <div className={cn("flex items-end gap-3", className)}>
      <span className={cn("transition-transform", talking && "animate-[ch-talk_0.4s_ease-in-out_4]")}>
        <Character id={id} size={size} />
      </span>
      <div className="relative mb-4 max-w-[34ch] rounded-2xl rounded-bl-md border border-line bg-elevated px-4 py-3 shadow-[0_10px_24px_-14px_rgb(0_0_0/0.5)]">
        <p className="text-caption font-bold text-fg-3">{c.name}</p>
        <p className="font-semibold leading-snug">{text}</p>
        <button
          type="button"
          onClick={() => {
            setTalking(true);
            speak(text, { pitch: c.voice.pitch, rate: c.voice.rate });
            window.setTimeout(() => setTalking(false), 1800);
          }}
          className="absolute -right-3 -top-3 grid size-9 place-items-center rounded-full bg-brand text-white shadow-lg"
          aria-label={`Hear ${c.name}`}
        >
          <Volume2 className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
