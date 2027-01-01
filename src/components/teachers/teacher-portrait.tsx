"use client";

import { useId, type CSSProperties } from "react";
import type { TeacherId } from "@/lib/teachers";
import "./teachers.css";

export type TeacherMood = "idle" | "speaking" | "thinking" | "celebrating";

type Look = {
  skin: [string, string, string]; // light, base, shadow
  lip: string;
  iris: string;
  hair: [string, string, string]; // highlight, base, deep
  brow: string;
  jacket: [string, string]; // light, dark
  lapel: string;
  shirt: string;
  face: string;
  glasses?: "rect" | "round";
  frame?: string;
  earring?: "hoop" | "pearl";
};

const LOOKS: Record<TeacherId, Look> = {
  luna: {
    skin: ["#F4C9A6", "#DFA57E", "#B97C57"],
    lip: "#B9525A",
    iris: "#5B3A24",
    hair: ["#6B4532", "#2E1C15", "#170D09"],
    brow: "#2A1A12",
    jacket: ["#4F74F0", "#2437B8"],
    lapel: "#1D2C94",
    shirt: "#F5F7FF",
    face: "M74 118 C74 80 95 58 120 58 C145 58 166 80 166 118 C166 150 154 175 137 187 C129 193 111 193 103 187 C86 175 74 150 74 118 Z",
    earring: "hoop",
  },
  nova: {
    skin: ["#F3CDAE", "#E2B08C", "#BC8762"],
    lip: "#A8605A",
    iris: "#6B5A2E",
    hair: ["#8A6446", "#4A3222", "#2A1B12"],
    brow: "#3A281B",
    jacket: ["#3A4A78", "#151E3F"],
    lapel: "#0E1530",
    shirt: "#EEF2FB",
    face: "M72 116 C72 78 94 56 120 56 C146 56 168 78 168 116 C168 152 160 178 142 190 C132 197 108 197 98 190 C80 178 72 152 72 116 Z",
    glasses: "rect",
    frame: "#1C2233",
  },
  ella: {
    skin: ["#FBE0CB", "#F0C4A4", "#CC9878"],
    lip: "#C05E66",
    iris: "#3F6E8C",
    hair: ["#F2D79A", "#D2A85F", "#9E7536"],
    brow: "#8E6A3A",
    jacket: ["#E3E9F5", "#AEBBD6"],
    lapel: "#95A3C3",
    shirt: "#FFFFFF",
    face: "M75 116 C75 78 96 58 120 58 C144 58 165 78 165 116 C165 146 153 170 136 184 C128 191 112 191 104 184 C87 170 75 146 75 116 Z",
    glasses: "round",
    frame: "#B8924E",
    earring: "pearl",
  },
};

/** Hair behind the head and over the forehead, different for each teacher. */
function Hair({ id, g, front }: { id: TeacherId; g: string; front: boolean }) {
  if (id === "luna")
    return front ? (
      <g>
        <path d="M74 122 C70 82 92 52 124 50 C152 50 170 72 170 104 C160 84 140 72 118 75 C100 79 86 94 78 124 Z" fill={`url(#${g})`} />
        <path d="M120 51 C104 62 95 84 92 108 C89 86 98 62 120 51 Z" fill="#1A100B" opacity="0.55" />
        <path d="M128 56 C146 60 160 74 164 92" fill="none" stroke="#8A5C44" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M112 58 C98 66 88 82 84 100" fill="none" stroke="#8A5C44" strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
      </g>
    ) : (
      <g>
        <path d="M66 114 C62 64 92 38 122 38 C156 38 182 64 177 116 C175 150 186 198 181 238 C178 258 158 264 150 250 C158 212 157 172 158 142 L84 142 C85 172 84 214 92 250 C84 264 62 258 59 238 C55 198 68 150 66 114 Z" fill={`url(#${g})`} />
        <path d="M70 150 C66 184 70 218 78 246 M78 146 C76 178 80 214 86 240 M172 150 C176 186 174 220 166 248 M164 146 C168 180 166 214 160 242" fill="none" stroke="#7A5040" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
        <path d="M60 236 C64 252 76 258 88 252 M182 236 C178 252 166 258 154 252" fill="none" stroke="#120906" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      </g>
    );
  if (id === "nova")
    return front ? (
      <g>
        <path d="M71 112 C66 70 91 44 122 44 C152 44 175 66 170 110 C166 96 160 86 151 80 C136 90 110 89 92 80 C82 88 75 98 71 112 Z" fill={`url(#${g})`} />
        <path d="M84 70 C96 46 132 38 154 54 C142 50 130 54 124 62 C114 52 98 56 84 70 Z" fill="#A47A58" opacity="0.5" />
        <path d="M100 52 C112 46 128 46 140 50 M96 60 C106 54 118 54 128 58" fill="none" stroke="#2A1B12" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      </g>
    ) : (
      <path d="M70 110 C67 74 90 48 122 48 C152 48 173 72 170 110 L170 124 L70 124 Z" fill={`url(#${g})`} />
    );
  return front ? (
    <g>
      <path d="M73 118 C70 76 93 50 121 50 C148 50 170 74 167 116 C159 92 145 77 121 75 C97 77 81 93 73 118 Z" fill={`url(#${g})`} />
      <path d="M77 112 C80 86 100 66 126 64 C109 74 97 90 93 112 Z" fill="#E8C47E" opacity="0.75" />
      <path d="M130 58 C148 62 160 76 163 96" fill="none" stroke="#FBEBC4" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
    </g>
  ) : (
    <g>
      <circle cx="121" cy="40" r="21" fill={`url(#${g})`} />
      <path d="M104 44 C108 30 124 24 136 32 M106 50 C114 38 130 36 138 44 M110 56 C118 48 130 48 136 54" fill="none" stroke="#9E7536" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
      <path d="M108 30 C116 24 128 24 135 32" fill="none" stroke="#FBEBC4" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <path d="M72 116 C70 76 92 52 121 52 C150 52 172 76 169 116 L169 128 L72 128 Z" fill={`url(#${g})`} />
    </g>
  );
}

/**
 * An original, illustrated portrait of one of Wisdawn's AI teachers (head and shoulders in a Wisdawn jacket).
 * Moods: idle (blinks and breathes), speaking (the mouth moves), thinking (looks up, one brow raised) and
 * celebrating (a wide smile and sparkles). Drawn in SVG; Reduce motion holds it still.
 */
export function TeacherPortrait({ id, mood = "idle", size = 160, face = false, className, style }: { id: TeacherId; mood?: TeacherMood; size?: number; /** Just the face, square (for small avatars). */ face?: boolean; className?: string; style?: CSSProperties }) {
  const L = LOOKS[id];
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = (n: string) => `tp${u}${n}`;
  const look = mood === "thinking" ? "translate(-2.5px, -3px)" : undefined;
  return (
    <svg viewBox={face ? "58 40 124 124" : "0 0 240 300"} width={size} height={face ? size : size * 1.25} className={`tp tp-${mood}${className ? ` ${className}` : ""}`} style={style} role="img" aria-label={`${id[0].toUpperCase()}${id.slice(1)}, AI teacher`}>
      <defs>
        <radialGradient id={k("skin")} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={L.skin[0]} />
          <stop offset="60%" stopColor={L.skin[1]} />
          <stop offset="100%" stopColor={L.skin[2]} />
        </radialGradient>
        <linearGradient id={k("neck")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={L.skin[2]} />
          <stop offset="55%" stopColor={L.skin[1]} />
        </linearGradient>
        <linearGradient id={k("hair")} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={L.hair[0]} />
          <stop offset="45%" stopColor={L.hair[1]} />
          <stop offset="100%" stopColor={L.hair[2]} />
        </linearGradient>
        <linearGradient id={k("jacket")} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={L.jacket[0]} />
          <stop offset="100%" stopColor={L.jacket[1]} />
        </linearGradient>
        <radialGradient id={k("iris")} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="35%" stopColor={L.iris} />
          <stop offset="100%" stopColor="#140c08" />
        </radialGradient>
        <linearGradient id={k("rim")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9D8FF" stopOpacity="0.38" />
          <stop offset="14%" stopColor="#C9D8FF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={k("eyeL")}>
          <path d="M87 124 Q100 113 113 124 Q100 132 87 124 Z" />
        </clipPath>
        <clipPath id={k("eyeR")}>
          <path d="M127 124 Q140 113 153 124 Q140 132 127 124 Z" />
        </clipPath>
      </defs>

      <g className="tp-breathe">
        {/* hair behind the head */}
        <Hair id={id} g={k("hair")} front={false} />
        {/* jacket and shoulders */}
        <path d="M18 300 C22 254 58 230 100 221 L140 221 C182 230 218 254 222 300 Z" fill={`url(#${k("jacket")})`} />
        <path d="M100 221 L120 266 L140 221 Z" fill={L.shirt} />
        <path d="M100 221 L120 266 L104 300 L82 300 L90 246 Z" fill={L.lapel} opacity="0.9" />
        <path d="M140 221 L120 266 L136 300 L158 300 L150 246 Z" fill={L.lapel} opacity="0.75" />
        <path d="M22 300 C26 262 52 240 86 230" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="2" />
        {id === "nova" ? (
          <>
            <path d="M34 262 C48 244 70 232 92 226 L96 236 C74 242 54 254 42 272 Z" fill="#C9D3EA" opacity="0.85" />
            <path d="M206 262 C192 244 170 232 148 226 L144 236 C166 242 186 254 198 272 Z" fill="#AEB9D4" opacity="0.8" />
          </>
        ) : null}
        {/* the Wisdawn pin */}
        <circle cx="160" cy="262" r="8" fill="#0B1026" stroke="#C7D2FE" strokeOpacity="0.6" />
        <path d="M155 259 L157.5 266 L160 261 L162.5 266 L165 259" fill="none" stroke="#E0E7FF" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
        {/* neck */}
        <path d="M104 176 L136 176 L140 224 C128 232 112 232 100 224 Z" fill={`url(#${k("neck")})`} />
        {/* ears */}
        <ellipse cx="74" cy="126" rx="7" ry="12" fill={L.skin[1]} />
        <ellipse cx="166" cy="126" rx="7" ry="12" fill={L.skin[2]} />
        {L.earring === "hoop" ? (
          <>
            <circle cx="73" cy="142" r="4.5" fill="none" stroke="#E2B75A" strokeWidth="1.6" />
            <circle cx="167" cy="142" r="4.5" fill="none" stroke="#C99A3E" strokeWidth="1.6" />
          </>
        ) : L.earring === "pearl" ? (
          <>
            <circle cx="74" cy="140" r="3" fill="#FFFDF6" stroke="#E7DCC4" strokeWidth="0.6" />
            <circle cx="166" cy="140" r="3" fill="#F3EEE2" stroke="#E7DCC4" strokeWidth="0.6" />
          </>
        ) : null}
        {/* face */}
        <path d={L.face} fill={`url(#${k("skin")})`} />
        <path d={L.face} fill={`url(#${k("rim")})`} />
        <ellipse cx="96" cy="150" rx="10" ry="6" fill="#E07A6E" opacity="0.16" />
        <ellipse cx="144" cy="150" rx="10" ry="6" fill="#E07A6E" opacity="0.14" />
        <path d="M152 96 C164 116 163 148 146 176" fill="none" stroke={L.skin[2]} strokeWidth="8" strokeOpacity="0.12" strokeLinecap="round" />
        {/* soft shadow under the jaw onto the neck */}
        <path d="M104 186 Q120 198 136 186 L137 196 Q120 206 103 196 Z" fill={L.skin[2]} opacity="0.35" />

        {/* eyes */}
        <g>
          <path d="M87 124 Q100 113 113 124 Q100 132 87 124 Z" fill="#FBFAF7" />
          <path d="M127 124 Q140 113 153 124 Q140 132 127 124 Z" fill="#FBFAF7" />
          <g className="tp-look" style={{ transform: look }}>
            <g clipPath={`url(#${k("eyeL")})`}>
              <circle cx="100" cy="123.5" r="6.4" fill={`url(#${k("iris")})`} />
              <circle cx="100" cy="123.5" r="2.8" fill="#0b0705" />
              <circle cx="102.2" cy="121.4" r="1.6" fill="#fff" />
            </g>
            <g clipPath={`url(#${k("eyeR")})`}>
              <circle cx="140" cy="123.5" r="6.4" fill={`url(#${k("iris")})`} />
              <circle cx="140" cy="123.5" r="2.8" fill="#0b0705" />
              <circle cx="142.2" cy="121.4" r="1.6" fill="#fff" />
            </g>
          </g>
          {/* lids: blink by sliding these down */}
          <g className="tp-lids">
            <path d="M86 124 Q100 111 114 123" fill="none" stroke="#1d130e" strokeWidth={id === "nova" ? 1.8 : 2.4} strokeLinecap="round" />
            <path d="M126 123 Q140 111 154 124" fill="none" stroke="#1d130e" strokeWidth={id === "nova" ? 1.8 : 2.4} strokeLinecap="round" />
            <path className="tp-blink" d="M86 124 Q100 112 114 124 Q100 133 86 124 Z M126 124 Q140 112 154 124 Q140 133 126 124 Z" fill={L.skin[1]} />
          </g>
          <path d="M89 117 Q100 110 111 116 M129 116 Q140 110 151 117" fill="none" stroke={L.skin[2]} strokeWidth="1.2" strokeOpacity="0.5" strokeLinecap="round" />
        </g>
        {/* brows */}
        <path d="M86 107 Q98 100 113 105" fill="none" stroke={L.brow} strokeWidth="3.4" strokeLinecap="round" />
        <path className="tp-brow-r" d="M127 105 Q142 100 154 107" fill="none" stroke={L.brow} strokeWidth="3.4" strokeLinecap="round" />
        {/* nose */}
        <path d="M120 128 Q117 143 113 149 Q118 153 125 151" fill="none" stroke={L.skin[2]} strokeWidth="1.7" strokeOpacity="0.75" strokeLinecap="round" />
        <path d="M122 130 Q124 140 126 146" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.25" strokeLinecap="round" />
        {/* mouth */}
        {mood === "celebrating" ? (
          <g>
            <path d="M104 163 Q120 186 136 163 Q120 168 104 163 Z" fill="#5A1F24" />
            <path d="M107 164.5 Q120 168.5 133 164.5 L132 168 Q120 171 108 168 Z" fill="#FFFFFF" />
            <path d="M104 163 Q120 168 136 163" fill="none" stroke={L.lip} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ) : mood === "speaking" ? (
          <g className="tp-talk">
            <ellipse cx="120" cy="167" rx="11" ry="6" fill="#5A1F24" />
            <path d="M109 165 Q120 161 131 165" fill="none" stroke={L.lip} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M110 169.5 Q120 174.5 130 169.5" fill="none" stroke={L.lip} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M107 165 Q120 173 133 165 Q120 177 107 165 Z" fill={L.lip} opacity="0.92" />
            <path d="M106 165 Q120 171 134 165" fill="none" stroke="#6E2A2E" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M114 171 Q120 173 126 171" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.35" strokeLinecap="round" />
          </g>
        )}
        {/* glasses */}
        {L.glasses === "rect" ? (
          <g fill="rgb(255 255 255 / 0.08)" stroke={L.frame} strokeWidth="2.4">
            <rect x="85" y="113" width="30" height="21" rx="6" />
            <rect x="125" y="113" width="30" height="21" rx="6" />
            <path d="M115 121 Q120 118 125 121 M85 119 L74 117 M155 119 L166 117" fill="none" />
          </g>
        ) : L.glasses === "round" ? (
          <g fill="rgb(255 255 255 / 0.08)" stroke={L.frame} strokeWidth="1.8">
            <circle cx="100" cy="123" r="14" />
            <circle cx="140" cy="123" r="14" />
            <path d="M114 121 Q120 117 126 121 M86 121 L75 118 M154 121 L165 118" fill="none" />
          </g>
        ) : null}
        {/* hair in front */}
        <Hair id={id} g={k("hair")} front />
      </g>

      {mood === "thinking" ? (
        <g className="tp-think" fill="#C7D2FE">
          <circle cx="186" cy="88" r="4" />
          <circle cx="198" cy="70" r="6" />
          <circle cx="214" cy="48" r="9" />
        </g>
      ) : null}
      {mood === "celebrating" ? (
        <g className="tp-sparkle" fill="#F5C451">
          <path d="M40 80 L43 90 L53 93 L43 96 L40 106 L37 96 L27 93 L37 90 Z" />
          <path d="M196 60 L198.5 68 L206 70.5 L198.5 73 L196 81 L193.5 73 L186 70.5 L193.5 68 Z" />
          <path d="M206 150 L208 156 L214 158 L208 160 L206 166 L204 160 L198 158 L204 156 Z" />
        </g>
      ) : null}
    </svg>
  );
}
