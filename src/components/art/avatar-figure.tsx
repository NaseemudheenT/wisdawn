"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { PersonAvatar, resolveLook, shade, shirts, skins, type AvatarLook } from "./avatar";

/**
 * The learner's avatar from head to toe, in the Wisdawn style: a big friendly head (the same face, hair and extras
 * the learner built), shoulders, arms and hands, the top they picked (T-shirt, hoodie, shirt, jumper or blazer),
 * trousers and trainers. A soft glowing halo sits behind, and the figure breathes gently unless motion is calmed.
 */

const TROUSERS = ["#2f3d63", "#3b3f4a", "#5b4a3a", "#2a4f6b", "#4b3a63"];
const SOLES = ["#ffcf3f", "#4f5bff", "#ff5f7a", "#14a38b", "#e0962b"];

export function AvatarFigure({ name, look, height = 260, className, halo = true }: { name: string; look?: AvatarLook; height?: number; className?: string; halo?: boolean }) {
  const id = useId().replace(/:/g, "");
  const L = resolveLook(name, look);
  const skin = skins[L.skin];
  const skinDark = shade(skin, -0.14);
  const top = shirts[L.shirt];
  const topDark = shade(top, -0.2);
  const topLight = shade(top, 0.12);
  const pants = TROUSERS[(L.shirt + L.skin) % TROUSERS.length];
  const pantsDark = shade(pants, -0.25);
  const sole = SOLES[(L.hair + L.shirt) % SOLES.length];
  const child = L.age === 0;
  const width = height * 0.5;
  // Bitmoji-like proportions: the head is about a quarter of the height; children get a bigger head.
  const headK = child ? 0.92 : 0.8;

  const detail = () => {
    switch (L.top) {
      case 1: // hoodie: pocket, strings, hood rim
        return (
          <>
            <path d="M33 84 C36 78 64 78 67 84 C62 90 38 90 33 84 Z" fill={topDark} />
            <path d="M45 88 V103 M55 88 V103" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="45" cy="104" r="1.4" fill="#fff" />
            <circle cx="55" cy="104" r="1.4" fill="#fff" />
            <path d="M37 124 H63 L60 138 H40 Z" fill={topDark} opacity=".55" />
          </>
        );
      case 2: // shirt: collar and buttons
        return (
          <>
            <path d="M41 80 L50 90 L45 79 Z M59 80 L50 90 L55 79 Z" fill="#fff" />
            {[96, 106, 116, 126, 136].map((y) => (
              <circle key={y} cx="50" cy={y} r="1.2" fill={topDark} />
            ))}
            <path d="M50 90 V146" stroke={topDark} strokeWidth=".8" opacity=".5" />
          </>
        );
      case 3: // jumper: ribbed neck and hem
        return (
          <>
            <path d="M41 80 Q50 87 59 80 L60 84 Q50 92 40 84 Z" fill={topDark} />
            <path d="M29 140 H71 V147 H29 Z" fill={topDark} />
            <path d="M33 141 V146 M38 141 V146 M43 141 V146 M48 141 V146 M53 141 V146 M58 141 V146 M63 141 V146 M68 141 V146" stroke={top} strokeWidth=".9" />
          </>
        );
      case 4: // blazer: lapels, shirt and a pocket square
        return (
          <>
            <path d="M43 80 L50 104 L57 80 Z" fill="#fff" />
            <path d="M49 86 L51 86 L52 100 L50 104 L48 100 Z" fill="#e14b3b" />
            <path d="M43 80 L50 104 L36 92 Z M57 80 L50 104 L64 92 Z" fill={topDark} />
            <circle cx="50" cy="118" r="1.5" fill={topDark} />
            <circle cx="50" cy="130" r="1.5" fill={topDark} />
            <path d="M60 99 h6 l-1 3 h-4 z" fill="#fff" />
          </>
        );
      default: // T-shirt: crew neck and a little Wisdawn star
        return (
          <>
            <path d="M42 80 Q50 87 58 80" stroke={topDark} strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="m50 103 2 4.2 4.6.5-3.4 3.1 1 4.5-4.2-2.3-4.2 2.3 1-4.5-3.4-3.1 4.6-.5z" fill="#fff" opacity=".9" />
          </>
        );
    }
  };

  return (
    <span role="img" aria-label={`${name}, full figure`} className={cn("avatar-figure relative inline-block shrink-0", className)} style={{ width, height }}>
      {halo ? <span className="avatar-halo" aria-hidden /> : null}
      <svg viewBox="0 0 100 200" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={topLight} />
            <stop offset="1" stopColor={top} />
          </linearGradient>
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pants} />
            <stop offset="1" stopColor={pantsDark} />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="194" rx="26" ry="4.5" fill="#0b0830" opacity=".22" />
        <g className="figure-breathe">
          {/* legs and trainers */}
          <path d="M33 140 H67 L66 184 H53.5 L50 152 L46.5 184 H34 Z" fill={`url(#${id}p)`} />
          <path d="M50 152 L46.5 184 H43 L48 150 Z" fill={pantsDark} opacity=".5" />
          <g>
            <path d="M31 184 H47 C49 184 50 186 50 188 V190 H28 C28 186.5 29 184 31 184 Z" fill="#fff" />
            <path d="M28 190 H50 V192 H28 Z" fill={sole} />
            <path d="M53 184 H69 C71 184 72 186.5 72 190 H50 V188 C50 186 51 184 53 184 Z" fill="#fff" />
            <path d="M50 190 H72 V192 H50 Z" fill={sole} />
            <path d="M36 186 h6 M58 186 h6" stroke={sole} strokeWidth="1.2" strokeLinecap="round" opacity=".8" />
          </g>
          {/* arms (behind the body) */}
          <path d="M32 86 C24 92 21 112 23 134" stroke={L.top === 0 ? skin : top} strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M68 86 C76 92 79 112 77 134" stroke={L.top === 0 ? skin : top} strokeWidth="10" strokeLinecap="round" fill="none" />
          {L.top === 0 ? (
            <>
              <path d="M32 86 C27 89 25 95 24.5 101" stroke={top} strokeWidth="11" strokeLinecap="round" fill="none" />
              <path d="M68 86 C73 89 75 95 75.5 101" stroke={top} strokeWidth="11" strokeLinecap="round" fill="none" />
            </>
          ) : null}
          <circle cx="23" cy="138" r="6" fill={skin} />
          <circle cx="77" cy="138" r="6" fill={skin} />
          <path d="M20 139 a3.5 3.5 0 0 0 6 0" stroke={skinDark} strokeWidth=".9" fill="none" />
          <path d="M74 139 a3.5 3.5 0 0 0 6 0" stroke={skinDark} strokeWidth=".9" fill="none" />
          {/* body */}
          <path d="M30 86 C30 80 39 77 50 77 C61 77 70 80 70 86 L71.5 141 C71.5 146 64 148 50 148 C36 148 28.5 146 28.5 141 Z" fill={`url(#${id}t)`} />
          <path d="M63 80 C68 82 70 84 70 88 L71.5 141 C71.5 144 69 146 64 147 Z" fill={topDark} opacity=".3" />
          {detail()}
        </g>
      </svg>
      {/* The same head the learner built, on top of the body: its neck meets the collar. */}
      <span className="figure-head absolute left-1/2 -translate-x-1/2" style={{ top: (0.785 - 0.86 * headK) * width, width: headK * width }}>
        <PersonAvatar name={name} look={L} size={headK * width} part="head" />
      </span>
    </span>
  );
}
