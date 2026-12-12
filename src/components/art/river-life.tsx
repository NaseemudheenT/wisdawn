import type { Scene } from "@/lib/courses";

/**
 * Life on the river: a tour boat with lit windows and a wake, a little sailing boat, a pair of swans
 * and, after dark, floating lanterns. Everything bobs on the waves and is mirrored in the water.
 * The boat takes the colours of the course's city. Pure CSS animation; it pauses with Calm motion and
 * hides when "Live details" is off.
 */
const HULL: Record<"london" | "tech" | "edinburgh", { hull: string; stripe: string; cabin: string }> = {
  london: { hull: "#1d2846", stripe: "#d8343c", cabin: "#f1f3f8" },
  tech: { hull: "#16233a", stripe: "#2fd0ff", cabin: "#dfe9f5" },
  edinburgh: { hull: "#1f3550", stripe: "#f2f2f2", cabin: "#e9edf3" },
};

function Cruiser({ scene }: { scene: "london" | "tech" | "edinburgh" }) {
  const c = HULL[scene];
  return (
    <svg viewBox="0 0 132 34" className="block h-full w-full overflow-visible">
      {/* Wake spreading behind the stern */}
      <path className="wake" d="M4 30 L-60 25 M4 31 L-70 35" fill="none" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M2 21 L126 21 L118 31 Q64 34 10 31 Z" fill={c.hull} />
      <path d="M3 22.5 L125 22.5 L123.6 24.6 L4.6 24.6 Z" fill={c.stripe} />
      <path d="M18 21 L18 11 Q19 8 24 8 L104 8 Q110 8 112 13 L114 21 Z" fill={c.cabin} />
      <path d="M22 8 L104 8 Q108 8 109.5 10 L20.5 10 Q20.6 8.4 22 8 Z" fill={c.stripe} opacity="0.85" />
      {Array.from({ length: 11 }, (_, i) => (
        <rect key={i} className="boat-win" x={24 + i * 7.6} y={12.4} width={5.2} height={5} rx={1.2} />
      ))}
      <rect x={60} y={2} width={2} height={6} fill={c.hull} />
      <path d="M62 2.4 L70 4 L62 5.6 Z" fill={c.stripe} />
      <circle className="boat-light" cx={124} cy={19} r={1.4} />
    </svg>
  );
}

/** Paris: a long, low bateau-mouche with a glass roof. */
function BateauMouche() {
  return (
    <svg viewBox="0 0 150 30" className="block h-full w-full overflow-visible">
      <path className="wake" d="M4 26 L-60 21 M4 27 L-70 31" fill="none" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M2 18 L146 18 L138 27 Q74 30 10 27 Z" fill="#22304c" />
      <path d="M3 19.5 L145 19.5 L144 21 L4 21 Z" fill="#e8e2cf" />
      <path d="M12 18 L16 9 Q18 6 24 6 L126 6 Q132 6 135 10 L138 18 Z" className="glass-roof" />
      <path d="M16 9 L134 9" stroke="#e8e2cf" strokeWidth="0.8" opacity="0.7" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} className="boat-win" x={20 + i * 8} y={11} width={6} height={5} rx={1} />
      ))}
      <path d="M128 4 L128 6 M127 2 h4 l-1 2 h-2 Z" stroke="#22304c" fill="#d8343c" />
      <circle className="boat-light" cx={144} cy={16} r={1.4} />
    </svg>
  );
}

/** Madrid, Edinburgh: a little rowing boat with someone at the oars. */
function Rowboat({ colour = "#2f7fbf" }: { colour?: string }) {
  return (
    <svg viewBox="0 0 44 22" className="block h-full w-full overflow-visible">
      <path d="M2 14 L42 14 L37 20 Q22 22 7 20 Z" fill={colour} />
      <path d="M3 14.8 L41 14.8" stroke="#f3e6c8" strokeWidth="1" />
      <circle cx="22" cy="5" r="2.6" fill="#3a2a22" />
      <path d="M19 14 Q19 8 22 8 Q25 8 25 14 Z" fill="#e8553f" />
      <path className="oar oar-a" d="M21 10 L6 19" stroke="#8a5a32" strokeWidth="1.2" strokeLinecap="round" />
      <path className="oar oar-b" d="M23 10 L38 19" stroke="#8a5a32" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/** Oxford and Cambridge: a punt, pushed along with a long pole (restored from the first river). */
function Punt() {
  return (
    <svg viewBox="0 0 140 70" className="block h-full w-full overflow-visible">
      <path d="M6 54 H130 L124 62 H12 Z" fill="#5a3a22" />
      <path d="M10 52 H126" stroke="#8a5a32" strokeWidth="3" />
      <circle cx="112" cy="20" r="5" fill="#2b3140" />
      <path d="M112 25 V42 M112 30 L104 38 M112 30 L120 24 M112 42 L108 52 M112 42 L116 52" stroke="#2b3140" strokeWidth="3.4" strokeLinecap="round" />
      <path className="punt-pole" d="M121 6 L100 66" stroke="#c9a36a" strokeWidth="2" />
      <circle cx="40" cy="44" r="5" fill="#e0962b" />
      <path d="M34 52 C34 46 46 46 46 52 Z" fill="#3f5a8f" />
      <circle cx="62" cy="44" r="5" fill="#1fa8e0" />
      <path d="M56 52 C56 46 68 46 68 52 Z" fill="#14a38b" />
    </svg>
  );
}

/** The royal castle: a gilded barge with a canopy and the royal banner. */
function RoyalBarge() {
  return (
    <svg viewBox="0 0 120 40" className="block h-full w-full overflow-visible">
      <path className="wake" d="M6 34 L-50 30 M6 35 L-58 39" fill="none" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M2 26 Q4 34 14 35 L104 35 Q114 33 118 22 L110 26 Z" fill="#6b1d2e" />
      <path d="M4 27 L111 27" stroke="#e0b04a" strokeWidth="1.6" />
      <path d="M118 22 Q122 16 116 12" stroke="#e0b04a" strokeWidth="2" fill="none" />
      <path d="M30 26 V14 M80 26 V14" stroke="#e0b04a" strokeWidth="1.4" />
      <path d="M26 14 Q55 4 84 14 Z" fill="#b2223a" />
      <path d="M26 14 h58" stroke="#e0b04a" strokeWidth="1.2" />
      <path d="M55 6 V0" stroke="#6b1d2e" strokeWidth="1" />
      <path className="banner-cloth" d="M55.5 0 H66 V6 H55.5 Z" fill="#f2c14e" />
      {[40, 50, 60, 70].map((x) => (
        <circle key={x} className="boat-win" cx={x} cy={21} r={1.8} />
      ))}
    </svg>
  );
}

function Sailboat() {
  return (
    <svg viewBox="0 0 40 46" className="block h-full w-full overflow-visible">
      <path d="M20 4 L20 34" stroke="#4a4f6e" strokeWidth="1.2" />
      <path className="sail" d="M21 5 Q33 20 34 32 L21 32 Z" fill="#fbfbff" />
      <path className="sail" d="M19 9 Q10 22 8 32 L19 32 Z" fill="#eef1fb" />
      <path d="M4 34 L36 34 L31 41 L9 41 Z" fill="#c44a3a" />
      <path d="M5.5 36 L34.5 36" stroke="#f3e6c8" strokeWidth="1.2" />
    </svg>
  );
}

function Swan({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 30 22" className={flip ? "block h-full w-full -scale-x-100" : "block h-full w-full"}>
      <path d="M3 16 Q6 10 15 12 Q22 13 27 11 Q25 18 16 19 Q7 20 3 16 Z" fill="#fbfbf8" />
      <path d="M8 13.5 Q7 6 11 3.2 Q13.6 1.6 14.6 3.6" fill="none" stroke="#fbfbf8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M14.4 3.4 L17 4.4 L14.6 5" fill="#f08a24" />
      <circle cx={12.9} cy={3.4} r={0.6} fill="#20222e" />
      <path d="M14 14.6 Q19 13.4 23 12.4" stroke="#e5e6ee" strokeWidth="1" fill="none" />
    </svg>
  );
}

function Floating({ className, children, w, h }: { className: string; children: React.ReactNode; w: number; h: number }) {
  return (
    <div className={`life river-float ${className}`} style={{ width: w, height: h }}>
      <div className="bob">{children}</div>
      <div className="bob float-mirror" aria-hidden>
        {children}
      </div>
    </div>
  );
}

function MainBoat({ scene }: { scene: Scene }) {
  if (scene === "paris")
    return (
      <Floating className="cruise" w={150} h={30}>
        <BateauMouche />
      </Floating>
    );
  if (scene === "castle")
    return (
      <Floating className="cruise cruise-slow" w={120} h={40}>
        <RoyalBarge />
      </Floating>
    );
  if (scene === "oxford" || scene === "cambridge")
    return (
      <Floating className="cruise cruise-slow" w={84} h={42}>
        <Punt />
      </Floating>
    );
  if (scene === "madrid")
    return (
      <Floating className="cruise cruise-row" w={44} h={22}>
        <Rowboat colour="#c8432f" />
      </Floating>
    );
  return (
    <Floating className="cruise" w={132} h={34}>
      <Cruiser scene={scene === "tech" ? "tech" : scene === "edinburgh" ? "edinburgh" : "london"} />
    </Floating>
  );
}

export function RiverLife({ scene }: { scene: Scene }) {
  const sail = scene === "london" || scene === "paris" || scene === "tech";
  const rowing = scene === "madrid" || scene === "edinburgh";
  return (
    <div className="river-life pointer-events-none absolute inset-0" aria-hidden data-river={scene}>
      <MainBoat scene={scene} />
      {sail ? (
        <Floating className="sail-by" w={30} h={35}>
          <Sailboat />
        </Floating>
      ) : rowing ? (
        <Floating className="sail-by row-by" w={40} h={20}>
          <Rowboat colour={scene === "madrid" ? "#2f7fbf" : "#2f6b4c"} />
        </Floating>
      ) : null}
      <Floating className="swans" w={42} h={16}>
        <div className="flex h-full gap-1.5">
          <Swan />
          <span className="w-4 shrink-0 pt-1">
            <Swan />
          </span>
        </div>
      </Floating>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`life lantern lantern-${i}`}>
          <span className="lantern-glow" />
        </span>
      ))}
    </div>
  );
}
