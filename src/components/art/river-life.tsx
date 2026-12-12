import type { Scene } from "@/lib/courses";

/**
 * Life on the river: a tour boat with lit windows and a wake, a little sailing boat, a pair of swans
 * and, after dark, floating lanterns. Everything bobs on the waves and is mirrored in the water.
 * The boat takes the colours of the course's city. Pure CSS animation; it pauses with Calm motion and
 * hides when "Live details" is off.
 */
const HULL: Record<Scene, { hull: string; stripe: string; cabin: string }> = {
  london: { hull: "#1d2846", stripe: "#d8343c", cabin: "#f1f3f8" },
  paris: { hull: "#22304c", stripe: "#e8e2cf", cabin: "#bfd6ea" },
  madrid: { hull: "#5b2a2a", stripe: "#f2c14e", cabin: "#f6efe2" },
  castle: { hull: "#3d2a1a", stripe: "#c99a3a", cabin: "#efe2c4" },
  tech: { hull: "#16233a", stripe: "#2fd0ff", cabin: "#dfe9f5" },
};

function Cruiser({ scene }: { scene: Scene }) {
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

export function RiverLife({ scene }: { scene: Scene }) {
  return (
    <div className="river-life pointer-events-none absolute inset-0" aria-hidden>
      <Floating className="cruise" w={132} h={34}>
        <Cruiser scene={scene} />
      </Floating>
      <Floating className="sail-by" w={30} h={35}>
        <Sailboat />
      </Floating>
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
