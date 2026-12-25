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
  delhi: { lamp: "fernandina", extras: [["bench", 14], ["orange", 34], ["bench", 58], ["orange", 82]] },
  agra: { lamp: "lantern", extras: [["orange", 12], ["bench", 40], ["orange", 70], ["bench", 90]] },
  kochi: { lamp: "gas", extras: [["bench", 18], ["umbrella", 40], ["bench", 64], ["umbrella", 86]] },
  newyork: { lamp: "victorian", extras: [["bench", 12], ["umbrella", 30], ["bench", 56], ["postbox", 78]] },
  dubai: { lamp: "neon", extras: [["bench", 16], ["drone", 40], ["bench", 66], ["drone", 88]] },
  arabia: { lamp: "lantern", extras: [["stall", 14], ["bench", 40], ["stall", 66], ["bench", 90]] },
  tokyo: { lamp: "lantern", extras: [["bike", 14], ["bench", 36], ["bike", 62], ["umbrella", 84]] },
  sydney: { lamp: "victorian", extras: [["bench", 14], ["umbrella", 38], ["bench", 62], ["bike", 86]] },
  cairo: { lamp: "fernandina", extras: [["stall", 12], ["orange", 36], ["stall", 62], ["orange", 86]] },
  rome: { lamp: "lantern", extras: [["umbrella", 12], ["stall", 34], ["umbrella", 58], ["orange", 82]] },
  rio: { lamp: "victorian", extras: [["umbrella", 12], ["bench", 34], ["umbrella", 58], ["bench", 82]] },
  beijing: { lamp: "lantern", extras: [["bike", 14], ["bench", 38], ["bike", 62], ["stall", 86]] },
  seoul: { lamp: "lantern", extras: [["bench", 14], ["bike", 36], ["bench", 60], ["stall", 84]] },
  moscow: { lamp: "victorian", extras: [["bench", 14], ["postbox", 38], ["bench", 62], ["bench", 86]] },
  istanbul: { lamp: "lantern", extras: [["stall", 12], ["bench", 36], ["stall", 62], ["umbrella", 86]] },
  bali: { lamp: "lantern", extras: [["umbrella", 14], ["stall", 38], ["umbrella", 62], ["bench", 86]] },
  kilimanjaro: { lamp: "lantern", extras: [["stall", 16], ["bench", 44], ["stall", 72]] },
  amsterdam: { lamp: "victorian", extras: [["bike", 10], ["bike", 28], ["bench", 46], ["bike", 66], ["bike", 84]] },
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


/* Traffic along the riverside road: each place's own vehicles, lit at night. */
type Vehicle = "ddbus" | "cab" | "car" | "scooter" | "bus" | "carriage" | "pod" | "cyclist";
const TRAFFIC: Record<Scene, [Vehicle, string, number, number, "r" | "l"][]> = {
  // [kind, colour, seconds to cross, start offset (s), direction]
  london: [["ddbus", "#d8302b", 46, 0, "r"], ["cab", "#1c1c24", 30, 12, "l"], ["car", "#e8e8ee", 34, 25, "r"], ["ddbus", "#d8302b", 52, 30, "l"], ["cab", "#1c1c24", 28, 40, "r"]],
  paris: [["car", "#e9e2cf", 32, 0, "r"], ["scooter", "#5aa0d8", 24, 9, "l"], ["bus", "#3c7f5a", 48, 20, "r"], ["car", "#b8322f", 30, 31, "l"], ["scooter", "#e0b24a", 22, 44, "r"]],
  madrid: [["bus", "#d8302b", 46, 0, "r"], ["car", "#f2f2f2", 30, 10, "l"], ["car", "#2f6fbf", 33, 22, "r"], ["scooter", "#e0b24a", 24, 36, "l"]],
  castle: [["carriage", "#6b1d2e", 70, 0, "r"], ["carriage", "#2a3550", 80, 40, "l"]],
  tech: [["pod", "#eef4fb", 20, 0, "r"], ["pod", "#eef4fb", 22, 7, "l"], ["pod", "#eef4fb", 18, 13, "r"], ["pod", "#eef4fb", 24, 19, "l"], ["pod", "#eef4fb", 21, 27, "r"]],
  edinburgh: [["bus", "#7a1f3d", 46, 0, "r"], ["car", "#e8e8ee", 30, 12, "l"], ["cab", "#1c1c24", 30, 26, "r"]],
  oxford: [["cyclist", "#2b3140", 40, 0, "r"], ["cyclist", "#2b3140", 44, 14, "l"], ["car", "#3c5a8f", 30, 24, "r"], ["cyclist", "#2b3140", 38, 33, "l"]],
  cambridge: [["cyclist", "#2b3140", 42, 0, "l"], ["cyclist", "#2b3140", 38, 12, "r"], ["bus", "#2f6b4c", 50, 22, "l"], ["cyclist", "#2b3140", 40, 35, "r"]],
  // Delhi's green-and-yellow autos (as scooters), red DTC buses and cars
  delhi: [["scooter", "#2f9e44", 24, 0, "r"], ["bus", "#c0392b", 48, 8, "l"], ["car", "#f2f2f2", 30, 18, "r"], ["scooter", "#f2c94c", 22, 28, "l"], ["car", "#1c1c24", 32, 38, "r"]],
  agra: [["scooter", "#2f9e44", 26, 0, "r"], ["carriage", "#7a3b1d", 70, 10, "l"], ["car", "#f2f2f2", 32, 24, "r"]],
  kochi: [["scooter", "#f2c94c", 24, 0, "r"], ["bus", "#2f6fbf", 46, 10, "l"], ["scooter", "#2f9e44", 26, 22, "r"], ["car", "#f2f2f2", 30, 34, "l"]],
  newyork: [["cab", "#f5c518", 26, 0, "r"], ["cab", "#f5c518", 28, 9, "l"], ["bus", "#2f6fbf", 48, 18, "r"], ["car", "#1c1c24", 30, 28, "l"], ["cab", "#f5c518", 25, 36, "r"]],
  arabia: [["car", "#e9e2d0", 40, 0, "r"], ["car", "#1c1c24", 46, 16, "l"]],
  dubai: [["car", "#f2f2f2", 22, 0, "r"], ["car", "#1c1c24", 24, 8, "l"], ["pod", "#eef4fb", 20, 15, "r"], ["car", "#c0a060", 26, 24, "l"]],
  tokyo: [["car", "#f2f2f2", 28, 0, "r"], ["cyclist", "#2b3140", 40, 8, "l"], ["bus", "#3c7f5a", 46, 18, "r"], ["cab", "#2c3e74", 28, 30, "l"]],
  sydney: [["bus", "#2f6fbf", 46, 0, "r"], ["car", "#f2f2f2", 30, 10, "l"], ["cyclist", "#2b3140", 40, 20, "r"], ["car", "#b8322f", 30, 32, "l"]],
  cairo: [["car", "#f2f2f2", 30, 0, "r"], ["bus", "#e0b24a", 50, 10, "l"], ["cab", "#1c1c24", 28, 22, "r"], ["carriage", "#7a3b1d", 70, 30, "l"]],
  rome: [["scooter", "#5aa0d8", 22, 0, "r"], ["car", "#b8322f", 28, 8, "l"], ["bus", "#c0392b", 48, 18, "r"], ["scooter", "#e0b24a", 22, 30, "l"]],
  rio: [["bus", "#f2c94c", 46, 0, "r"], ["car", "#f2f2f2", 28, 10, "l"], ["cyclist", "#2b3140", 40, 20, "r"], ["cab", "#f5c518", 28, 30, "l"]],
  beijing: [["bus", "#c0392b", 48, 0, "r"], ["cyclist", "#2b3140", 40, 8, "l"], ["car", "#1c1c24", 30, 18, "r"], ["scooter", "#2f6fbf", 24, 30, "l"]],
  seoul: [["bus", "#2f9e44", 46, 0, "r"], ["car", "#f2f2f2", 28, 10, "l"], ["cab", "#e0782b", 28, 20, "r"], ["car", "#1c1c24", 30, 32, "l"]],
  moscow: [["bus", "#2f6fbf", 48, 0, "r"], ["car", "#1c1c24", 30, 10, "l"], ["cab", "#f5c518", 28, 22, "r"], ["car", "#f2f2f2", 32, 34, "l"]],
  istanbul: [["cab", "#f5c518", 26, 0, "r"], ["bus", "#c0392b", 48, 10, "l"], ["car", "#f2f2f2", 30, 20, "r"], ["cab", "#f5c518", 28, 32, "l"]],
  bali: [["scooter", "#2f6fbf", 22, 0, "r"], ["scooter", "#f2c94c", 24, 7, "l"], ["car", "#f2f2f2", 30, 16, "r"], ["scooter", "#c0392b", 22, 26, "l"]],
  kilimanjaro: [["bus", "#2f9e44", 52, 0, "r"], ["car", "#e9e2d0", 38, 16, "l"]],
  amsterdam: [["cyclist", "#2b3140", 36, 0, "r"], ["cyclist", "#2b3140", 40, 8, "l"], ["cyclist", "#2b3140", 34, 16, "r"], ["bus", "#2f6fbf", 50, 24, "l"], ["cyclist", "#2b3140", 38, 32, "r"]],
};

function VehicleArt({ kind, colour }: { kind: Vehicle; colour: string }) {
  switch (kind) {
    case "ddbus":
      return (
        <svg viewBox="0 0 26 15" width="26" height="15">
          <rect x="0" y="0.5" width="25" height="12.5" rx="2" fill={colour} />
          <g className="w-buswin">{[2, 7, 12, 17].map((x) => [1.8, 7.4].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="3" rx="0.6" />))}</g>
          <circle cx="5" cy="13.4" r="1.6" fill="#1b1340" /><circle cx="20" cy="13.4" r="1.6" fill="#1b1340" />
          <rect className="headlight" x="24.2" y="10" width="1.2" height="1.4" /><rect className="taillight" x="0" y="10" width="1" height="1.4" />
        </svg>
      );
    case "bus":
      return (
        <svg viewBox="0 0 26 11" width="26" height="11">
          <rect x="0" y="0.5" width="25" height="8.5" rx="2" fill={colour} />
          <g className="w-buswin">{[2, 7, 12, 17].map((x) => <rect key={x} x={x} y={2} width="4" height="3" rx="0.6" />)}</g>
          <circle cx="5" cy="9.4" r="1.5" fill="#1b1340" /><circle cx="20" cy="9.4" r="1.5" fill="#1b1340" />
          <rect className="headlight" x="24.2" y="6.4" width="1.2" height="1.3" /><rect className="taillight" x="0" y="6.4" width="1" height="1.3" />
        </svg>
      );
    case "cab":
      return (
        <svg viewBox="0 0 16 8" width="16" height="8">
          <path d="M1 6 V4 Q1 3 3 3 L4.5 0.8 Q5 0.2 6 0.2 H10.5 Q11.4 0.2 12 1 L13.4 3 Q15.4 3.2 15.4 4.6 V6 Z" fill={colour} />
          <path className="car-win" d="M5.2 1.2 H7.6 V3 H4.2 Z M8.4 1.2 H10.6 L11.8 3 H8.4 Z" />
          <circle cx="4" cy="6.4" r="1.4" fill="#111" /><circle cx="12.4" cy="6.4" r="1.4" fill="#111" />
          <rect className="headlight" x="14.8" y="3.8" width="1" height="1" /><rect className="taillight" x="0.6" y="3.8" width="0.8" height="1" />
        </svg>
      );
    case "car":
      return (
        <svg viewBox="0 0 16 7" width="16" height="7">
          <path d="M0.6 5.4 V3.6 Q0.6 2.6 2.4 2.4 L4.6 0.6 H10 L12.4 2.4 Q15.4 2.6 15.4 4 V5.4 Z" fill={colour} />
          <path className="car-win" d="M5 1.2 H7.4 V2.4 H3.6 Z M8.2 1.2 H9.8 L11.2 2.4 H8.2 Z" />
          <circle cx="4" cy="5.6" r="1.3" fill="#111" /><circle cx="12" cy="5.6" r="1.3" fill="#111" />
          <rect className="headlight" x="14.8" y="3.2" width="0.9" height="0.9" /><rect className="taillight" x="0.4" y="3.2" width="0.8" height="0.9" />
        </svg>
      );
    case "scooter":
      return (
        <svg viewBox="0 0 10 9" width="10" height="9">
          <circle cx="5" cy="1.6" r="1.3" fill="#2b2b36" />
          <path d="M4.2 3 L5.8 3 L6.2 5.6 L3.6 5.6 Z" fill="#3a3f55" />
          <path d="M1.6 6.6 H7.4 L8.4 4.2" stroke={colour} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="2" cy="7.6" r="1.1" fill="#111" /><circle cx="8" cy="7.6" r="1.1" fill="#111" />
          <rect className="headlight" x="8.4" y="4" width="0.9" height="0.9" />
        </svg>
      );
    case "carriage":
      return (
        <svg viewBox="0 0 30 13" width="30" height="13">
          <path d="M22 5 Q24 3 27 3.4 L28.6 2 L29 3.6 Q29.4 5.4 27.6 6 L27.6 10 M23 6.4 V10 M26 6.4 V10" stroke="#3a2a20" strokeWidth="1.2" fill="none" />
          <path d="M21 4.8 Q24.6 4 27.6 6 L27 7.6 Q24 7 21.4 7.6 Z" fill="#5b3a22" />
          <path d="M2 2 Q2 0.5 4 0.5 H16 Q18 0.5 18 2 V8 H2 Z" fill={colour} />
          <path d="M2 2 H18" stroke="#e0b04a" strokeWidth="0.8" />
          <g className="w-buswin"><rect x="4.5" y="2.6" width="4" height="3" rx="0.5" /><rect x="11" y="2.6" width="4" height="3" rx="0.5" /></g>
          <circle cx="5" cy="10.4" r="2.4" fill="none" stroke="#e0b04a" strokeWidth="0.9" /><circle cx="15" cy="10.4" r="2.4" fill="none" stroke="#e0b04a" strokeWidth="0.9" />
          <path d="M18 6 H21.4" stroke="#3a2a20" strokeWidth="0.8" />
          <circle className="headlight" cx="19" cy="2.4" r="0.8" />
        </svg>
      );
    case "pod":
      return (
        <svg viewBox="0 0 18 7" width="18" height="7">
          <path d="M1 5.6 Q1 1 6 0.6 H12 Q17 1 17 5.6 Z" fill={colour} />
          <path className="car-win" d="M5 1.6 H12.6 Q15 2 15.6 3.6 H3.2 Q3.6 2 5 1.6 Z" />
          <rect className="pod-strip" x="1" y="5" width="16" height="1" rx="0.5" />
        </svg>
      );
    case "cyclist":
      return (
        <svg viewBox="0 0 12 12" width="12" height="12">
          <circle cx="6.6" cy="1.6" r="1.3" fill={colour} />
          <path d="M6.4 3 L5 6.4 L7.4 7.6 M5.4 4.4 L8.2 4.8" stroke={colour} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <g stroke={colour} strokeWidth="0.8" fill="none"><circle cx="2.6" cy="9" r="2.2" /><circle cx="9.4" cy="9" r="2.2" /><path d="M2.6 9 L5 6.4 H8.4 L9.4 9" /></g>
          <circle className="headlight" cx="10.6" cy="6" r="0.6" />
        </svg>
      );
  }
}

function Traffic({ place }: { place: Scene }) {
  const list = TRAFFIC[place] ?? TRAFFIC.london;
  return (
    <div className="traffic life" aria-hidden>
      {list.map(([kind, colour, secs, offset, dir], i) => (
        <span
          key={i}
          className={`vehicle vehicle-${dir}`}
          style={{ animationDuration: `${secs}s`, animationDelay: `${-offset}s` }}
        >
          <span className={dir === "l" ? "block -scale-x-100" : "block"}>
            <VehicleArt kind={kind} colour={colour} />
          </span>
        </span>
      ))}
    </div>
  );
}

export function Embankment({ place }: { place: Scene }) {
  const st = STREET[place] ?? STREET.london;
  const lamp = LAMPS[st.lamp];
  const lamps = Array.from({ length: 10 }, (_, i) => i * 10 + 5);
  return (
    <div className="embankment" data-street={place}>
      <Traffic place={place} />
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
