import type { ReactNode } from "react";
import type { Scene } from "@/lib/courses";

/**
 * The riverside in each place has its own street life: London's dolphin lamps and red phone boxes,
 * Paris's lantern posts, book stalls and café umbrellas, Madrid's three-globe Fernandina lamps and
 * orange trees, torches and banners at the royal castle, light bars and drones in the tech city,
 * gas lamps in Edinburgh, and willows and bicycles by the colleges of Oxford and Cambridge.
 * Lamps light up at dusk; in December festive lights hang between them.
 */
type Lamp = "victorian" | "lantern" | "fernandina" | "torch" | "neon" | "gas" | "college";
type Extra = "phonebox" | "bench" | "stall" | "umbrella" | "orange" | "banner" | "drone" | "postbox" | "willow" | "bike";

const STREET: Record<Scene, { lamp: Lamp; extras: [Extra, number][] }> = {
  london: { lamp: "victorian", extras: [["phonebox", 12], ["bench", 33], ["phonebox", 58], ["bench", 81]] },
  paris: { lamp: "lantern", extras: [["stall", 10], ["umbrella", 29], ["stall", 47], ["umbrella", 68], ["stall", 88]] },
  madrid: { lamp: "fernandina", extras: [["orange", 10], ["bench", 30], ["orange", 50], ["orange", 70], ["bench", 90]] },
  castle: { lamp: "torch", extras: [["banner", 10], ["banner", 40], ["banner", 70], ["banner", 92]] },
  tech: { lamp: "neon", extras: [["drone", 18], ["bench", 40], ["drone", 62], ["bench", 84]] },
  edinburgh: { lamp: "gas", extras: [["postbox", 14], ["bench", 38], ["postbox", 66], ["bench", 88]] },
  oxford: { lamp: "college", extras: [["willow", 11], ["bike", 32], ["willow", 52], ["bike", 74], ["willow", 92]] },
  cambridge: { lamp: "college", extras: [["willow", 9], ["bike", 28], ["willow", 47], ["bike", 66], ["willow", 86]] },
};

const S = "var(--w-near)";

/** Each lamp: its drawing, its size, and where its light sits (as [x, y] in px from the top left). */
const LAMPS: Record<Lamp, { w: number; h: number; glow: [number, number][]; draw: ReactNode; glowClass?: string }> = {
  victorian: {
    w: 22, h: 38, glow: [[4, 7], [18, 7]],
    draw: (
      <>
        <path d="M10 38 h2 v-24 h-2 Z M7 38 h8 l-1 -4 h-6 Z" fill={S} />
        <path d="M11 14 Q11 9 4 9 M11 14 Q11 9 18 9" stroke={S} strokeWidth="1.6" fill="none" />
        <circle cx="4" cy="7" r="2.6" className="lamp-head" />
        <circle cx="18" cy="7" r="2.6" className="lamp-head" />
        <path d="M9.5 6 h3 v-3 h-3 Z" fill={S} />
      </>
    ),
  },
  lantern: {
    w: 12, h: 40, glow: [[6, 7]],
    draw: (
      <>
        <path d="M5 40 h2 v-28 h-2 Z M3 40 h6 l-1 -5 h-4 Z" fill={S} />
        <path d="M3 12 h6 l-1 2 h-4 Z" fill={S} />
        <path d="M2.5 4 h7 l-1 8 h-5 Z" className="lamp-head" />
        <path d="M2 4 h8 l-4 -3 Z" fill={S} />
      </>
    ),
  },
  fernandina: {
    w: 22, h: 38, glow: [[11, 4], [3.5, 10], [18.5, 10]],
    draw: (
      <>
        <path d="M10 38 h2 v-28 h-2 Z M7 38 h8 l-1 -5 h-6 Z" fill={S} />
        <path d="M11 16 Q11 12 4 12 M11 16 Q11 12 18 12" stroke={S} strokeWidth="1.4" fill="none" />
        <circle cx="11" cy="4.5" r="2.6" className="lamp-head" />
        <circle cx="3.5" cy="10" r="2.3" className="lamp-head" />
        <circle cx="18.5" cy="10" r="2.3" className="lamp-head" />
      </>
    ),
  },
  torch: {
    w: 12, h: 34, glow: [[6, 5]],
    glowClass: "torch-glow",
    draw: (
      <>
        <path d="M5 34 h2 v-22 h-2 Z" fill={S} />
        <path d="M2 12 h8 l-2 -4 h-4 Z" fill={S} />
        <path className="flame" d="M6 0 C8.5 3 9 5.5 6 8.5 C3 5.5 3.5 3 6 0 Z" fill="#ffb13b" />
      </>
    ),
  },
  neon: {
    w: 18, h: 38, glow: [[9, 4]],
    glowClass: "neon-glow",
    draw: (
      <>
        <path d="M8 38 h2 v-34 h-2 Z" fill={S} />
        <rect x="1" y="2.5" width="16" height="2.6" rx="1.3" className="neon-bar" />
      </>
    ),
  },
  gas: {
    w: 12, h: 40, glow: [[6, 8]],
    draw: (
      <>
        <path d="M5 40 h2 v-27 h-2 Z M3 40 h6 l-1 -4 h-4 Z M2 20 h8 v1.4 h-8 Z" fill={S} />
        <path d="M3 5 h6 v8 h-6 Z" className="lamp-head" />
        <path d="M2 5 h8 l-4 -4 Z M3 13 h6 l-1 1.6 h-4 Z" fill={S} />
      </>
    ),
  },
  college: {
    w: 10, h: 30, glow: [[5, 5]],
    draw: (
      <>
        <path d="M4 30 h2 v-21 h-2 Z M2.5 30 h5 l-1 -4 h-3 Z" fill={S} />
        <circle cx="5" cy="5" r="3" className="lamp-head" />
        <path d="M3 8 h4 v1.4 h-4 Z" fill={S} />
      </>
    ),
  },
};

const EXTRAS: Record<Extra, { w: number; h: number; draw: ReactNode; className?: string }> = {
  phonebox: {
    w: 9, h: 18,
    draw: (
      <>
        <path d="M0.5 3 Q4.5 0 8.5 3 V18 H0.5 Z" fill="#c8232c" />
        <rect x="1.6" y="5.6" width="5.8" height="1.6" fill="#f3e9d6" opacity="0.9" />
        <g className="booth-win">
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={2 + c * 2.8} y={8.4 + r * 2.6} width="2.1" height="2" />))}
        </g>
      </>
    ),
  },
  bench: {
    w: 16, h: 8,
    draw: <path d="M0 3 h16 v1.4 h-16 Z M0 6 h16 v1.4 h-16 Z M1.5 3 v5 h1.2 v-5 Z M13.3 3 v5 h1.2 v-5 Z" fill={S} />,
  },
  stall: {
    w: 26, h: 12,
    draw: (
      <>
        <path d="M0 4 L3 0 H23 L26 4 Z" fill="#2f6b4c" />
        <rect x="1" y="4" width="24" height="8" fill="#3b7d59" />
        <rect x="3" y="5.5" width="20" height="2" fill="#e9dfc4" opacity="0.85" />
        <path d="M4 5.5 v2 M8 5.5 v2 M12 5.5 v2 M16 5.5 v2 M20 5.5 v2" stroke="#b5462f" strokeWidth="0.9" />
      </>
    ),
  },
  umbrella: {
    w: 18, h: 18,
    draw: (
      <>
        <path d="M1 7 Q9 -1 17 7 Z" fill="#d23b3b" />
        <path d="M4.5 7 Q9 -1 13.5 7 Z" fill="#f6efe6" />
        <path d="M8.5 7 h1 v11 h-1 Z" fill={S} />
        <path d="M3 18 v-5 h3 v5 M12 18 v-5 h3 v5 M5 12.5 h8" stroke={S} strokeWidth="1" fill="none" />
      </>
    ),
  },
  orange: {
    w: 16, h: 22,
    draw: (
      <>
        <circle cx="8" cy="7.5" r="7" fill="#3f7a3a" />
        <circle cx="5" cy="6" r="1.2" fill="#ff9a2e" />
        <circle cx="10.5" cy="5" r="1.2" fill="#ff9a2e" />
        <circle cx="8.5" cy="10" r="1.2" fill="#ff9a2e" />
        <path d="M7.4 13 h1.2 v5 h-1.2 Z" fill="#5b3a22" />
        <path d="M4 17 h8 l-1 5 h-6 Z" fill="#b5653a" />
      </>
    ),
  },
  banner: {
    w: 14, h: 34,
    draw: (
      <>
        <path d="M2 34 h1.6 v-33 h-1.6 Z" fill={S} />
        <path className="banner-cloth" d="M3.6 2 H13 V16 L8.3 13 L3.6 16 Z" fill="#b2223a" />
        <path d="M8.3 5 l1.4 2.4 l-1.4 2.4 l-1.4 -2.4 Z" fill="#f2c14e" />
      </>
    ),
  },
  drone: {
    w: 16, h: 30,
    className: "drone",
    draw: (
      <>
        <rect x="5" y="3" width="6" height="3" rx="1.5" fill="#dfe9f5" />
        <path d="M1 3.5 h4 M11 3.5 h4" stroke="#9fb3cc" strokeWidth="1" />
        <ellipse cx="2" cy="2.6" rx="2" ry="0.6" fill="#9fb3cc" className="rotor" />
        <ellipse cx="14" cy="2.6" rx="2" ry="0.6" fill="#9fb3cc" className="rotor" />
        <circle cx="8" cy="6.6" r="0.9" className="drone-led" />
      </>
    ),
  },
  postbox: {
    w: 7, h: 14,
    draw: (
      <>
        <path d="M0.5 3 Q3.5 0 6.5 3 V14 H0.5 Z" fill="#c8232c" />
        <rect x="1.5" y="4.5" width="4" height="0.9" fill="#1a1a1a" />
        <rect x="0" y="12.6" width="7" height="1.4" fill="#1a1a1a" />
      </>
    ),
  },
  willow: {
    w: 34, h: 30,
    className: "willow",
    draw: (
      <>
        <path d="M16 30 h2.4 v-14 h-2.4 Z" fill="#4f3a26" />
        <path className="willow-leaves" d="M17 3 C7 3 2 12 1 24 C5 18 8 15 10 16 C9 20 9 24 10 28 C12 22 14 18 17 16 C20 18 22 22 24 28 C25 24 25 20 24 16 C26 15 29 18 33 24 C32 12 27 3 17 3 Z" fill="#5d8f3a" />
      </>
    ),
  },
  bike: {
    w: 18, h: 11,
    draw: (
      <g stroke={S} strokeWidth="1.1" fill="none">
        <circle cx="4" cy="7.5" r="3.2" />
        <circle cx="14" cy="7.5" r="3.2" />
        <path d="M4 7.5 L7.5 2.5 H12.5 L14 7.5 M7.5 2.5 L9.5 7.5 L12.5 2.5 M6.5 1.5 H9 M12 1 l1.8 0.4" />
        <path d="M5 7 h6" stroke="#c99a3a" />
      </g>
    ),
  },
};

export function Embankment({ place }: { place: Scene }) {
  const st = STREET[place] ?? STREET.london;
  const lamp = LAMPS[st.lamp];
  const lamps = Array.from({ length: 10 }, (_, i) => i * 10 + 5);
  return (
    <div className="embankment" data-street={place}>
      {st.extras.map(([kind, x], i) => {
        const e = EXTRAS[kind];
        return (
          <span key={`${kind}-${i}`} className={`street-item ${e.className ?? ""}`} style={{ left: `${x}%`, width: e.w, height: e.h, animationDelay: `${-i * 1.7}s` }}>
            <svg viewBox={`0 0 ${e.w} ${e.h}`} width={e.w} height={e.h} overflow="visible">
              {e.draw}
            </svg>
          </span>
        );
      })}
      {lamps.map((x) => (
        <span key={x} className={`street-lamp lamp-${st.lamp}`} style={{ left: `${x}%`, width: lamp.w, height: lamp.h }}>
          <svg viewBox={`0 0 ${lamp.w} ${lamp.h}`} width={lamp.w} height={lamp.h} overflow="visible">
            {lamp.draw}
          </svg>
          {lamp.glow.map(([gx, gy], k) => (
            <span key={k} className={`lamp-glow ${lamp.glowClass ?? ""}`} style={{ left: gx - 16, top: gy - 16 }} />
          ))}
        </span>
      ))}
      {/* Festive lights: shown in December (data-festive on <html>). */}
      {(
        <svg className="festive" viewBox="0 0 1000 24" preserveAspectRatio="none">
          {lamps.slice(0, -1).map((x, i) => (
            <g key={x}>
              <path d={`M${x * 10} 2 Q${x * 10 + 50} 18 ${x * 10 + 100} 2`} stroke="#2a2a3a" strokeWidth="0.8" fill="none" />
              {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t, k) => (
                <circle key={k} cx={x * 10 + t * 100} cy={2 + 16 * 4 * t * (1 - t)} r="2.2" className={`bulb bulb-${(i + k) % 4}`} />
              ))}
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
