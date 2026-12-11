/**
 * The living sky behind the whole app.
 *
 * One sky, four times of day (set on <html data-phase> from the learner's clock):
 * the gradients cross-fade, the sun travels a real arc from sunrise on the left to
 * sunset on the right, and at night the moon crosses in its real phase among the stars.
 * Clouds use SVG fractal-noise displacement, so every cloud has its own natural shape;
 * how many there are changes through the day, and the wind sets their speed.
 * A British city stands on the horizon with its river in front (see world.tsx), and
 * the weather (rain, snow, fog, storms, rainbows) is layered on top. Planes cross by
 * day, aircraft lights blink at night, birds fly in the morning.
 * All motion stops with Reduce motion.
 */

import { Moon } from "./moon";
import { WeatherCanvas } from "./weather";
import { World } from "./world";

const SEEDS = [3, 11, 19, 27, 41, 53];

type CloudSpec = { seed: number; top: string; scale: number; duration: number; delay: number; opacity: number };

/* Far clouds drift slowly; near ones move faster, as in a real sky. */
const BACK: CloudSpec[] = [
  { seed: 3, top: "4vh", scale: 0.55, duration: 130, delay: -20, opacity: 0.72 },
  { seed: 19, top: "18vh", scale: 0.42, duration: 150, delay: -95, opacity: 0.62 },
  { seed: 41, top: "30vh", scale: 0.35, duration: 165, delay: -140, opacity: 0.52 },
  { seed: 27, top: "10vh", scale: 0.5, duration: 140, delay: -60, opacity: 0.6 },
  { seed: 53, top: "24vh", scale: 0.38, duration: 170, delay: -115, opacity: 0.5 },
];
const FRONT: CloudSpec[] = [
  { seed: 11, top: "-4vh", scale: 0.9, duration: 70, delay: -28, opacity: 0.95 },
  { seed: 27, top: "12vh", scale: 0.7, duration: 82, delay: -62, opacity: 0.9 },
  { seed: 53, top: "40vh", scale: 0.6, duration: 95, delay: -10, opacity: 0.6 },
  { seed: 19, top: "2vh", scale: 0.75, duration: 88, delay: -45, opacity: 0.85 },
];
/** Heavy cloud bank that rolls in with cloudy, rainy, stormy and snowy weather. */
const OVERCAST: CloudSpec[] = [
  { seed: 3, top: "-10vh", scale: 1.25, duration: 90, delay: -10, opacity: 0.92 },
  { seed: 19, top: "-6vh", scale: 1.1, duration: 105, delay: -55, opacity: 0.9 },
  { seed: 41, top: "8vh", scale: 0.95, duration: 120, delay: -80, opacity: 0.8 },
  { seed: 53, top: "18vh", scale: 0.8, duration: 100, delay: -30, opacity: 0.7 },
];

function Cloud({ c, className, storm }: { c: CloudSpec; className?: string; storm?: boolean }) {
  const top = storm ? "var(--storm-top)" : "var(--cloud-top)";
  const shade = storm ? "var(--storm-shade)" : "var(--cloud-shade)";
  const base = storm ? "var(--storm-base)" : "var(--cloud-base)";
  return (
    <div className={`sky-cloud ${className ?? ""}`} style={{ top: c.top, opacity: c.opacity, animationDuration: `calc(${c.duration}s / var(--wind, 1))`, animationDelay: `${c.delay}s` }}>
      <div style={{ transform: `scale(${c.scale})`, transformOrigin: "0 0" }}>
        <div className="relative h-[300px] w-[560px]">
          <span className="cloud-puff" style={{ boxShadow: `560px 300px 34px -18px ${top}`, filter: `url(#cb${c.seed})` }} />
          <span className="cloud-puff" style={{ boxShadow: `560px 340px 70px -58px ${shade}`, filter: `url(#cm${c.seed})`, left: "-540px" }} />
          <span className="cloud-puff" style={{ boxShadow: `560px 372px 60px -96px ${base}`, filter: `url(#cf${c.seed})`, left: "-540px" }} />
        </div>
      </div>
    </div>
  );
}

const STARS = (() => {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const make = (n: number, big: number) =>
    Array.from({ length: n }, () => ({ x: rand() * 100, y: rand() * 70, r: rand() * big + 0.25, o: rand() * 0.6 + 0.25, d: (rand() * 4).toFixed(2) }));
  return { far: make(150, 0.9), near: make(55, 1.6) };
})();

function StarLayer({ stars, className }: { stars: typeof STARS.far; className: string }) {
  return (
    <div className={className}>
      <div className="flex h-full w-[200%] animate-drift">
        {[0, 1].map((copy) => (
          <svg key={copy} className="h-full w-1/2" aria-hidden preserveAspectRatio="none">
            {stars.map((st, i) => (
              <circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill="#fff" opacity={st.o} className="animate-twinkle" style={{ animationDelay: `${st.d}s` }} />
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}

function Bird({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  return (
    <svg x={x} y={y} width={22 * s} height={10 * s} viewBox="0 0 22 10" overflow="visible">
      <path className="bird-wing" style={{ animationDelay: `${d}s` }} d="M1 3 Q6 0 11 6 Q16 0 21 3" fill="none" stroke="#4b4f80" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** The sun with bloom, soft rays and a faint lens flare. Its colour follows the time of day. */
function SunBody() {
  return (
    <div className="sun">
      <span className="sun-halo" />
      <span className="sun-rays" />
      <span className="sun-disc" />
      <span className="sun-flare">
        <span className="hex" style={{ left: 170, top: 110, width: 54, height: 54, background: "radial-gradient(circle, rgb(160 220 255 / 0.22), rgb(160 220 255 / 0.06) 70%, transparent)" }} />
        <span style={{ left: 300, top: 196, width: 110, height: 110, background: "radial-gradient(circle, transparent 52%, rgb(255 226 170 / 0.14) 66%, transparent 74%)" }} />
        <span style={{ left: 420, top: 274, width: 26, height: 26, background: "radial-gradient(circle, rgb(140 255 220 / 0.3), transparent 70%)" }} />
        <span className="hex" style={{ left: 560, top: 366, width: 84, height: 84, background: "radial-gradient(circle, rgb(140 180 255 / 0.13), rgb(140 180 255 / 0.04) 70%, transparent)" }} />
      </span>
    </div>
  );
}

export function Sky() {
  return (
    <div className="sky pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <svg width="0" height="0" className="absolute">
        <defs>
          {SEEDS.map((seed) => (
            <g key={seed}>
              <filter id={`cb${seed}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="4" seed={seed} />
                <feDisplacementMap in="SourceGraphic" scale="170" />
              </filter>
              <filter id={`cm${seed}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed={seed} />
                <feDisplacementMap in="SourceGraphic" scale="150" />
              </filter>
              <filter id={`cf${seed}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed={seed} />
                <feDisplacementMap in="SourceGraphic" scale="100" />
              </filter>
            </g>
          ))}
        </defs>
      </svg>

      {/* The sky itself: four gradients that cross-fade as the day goes by */}
      <div className="sky-grad sky-day absolute inset-0" />
      <div className="sky-grad sky-noon absolute inset-0" />
      <div className="sky-grad sky-dusk absolute inset-0" />
      <div className="sky-grad sky-night absolute inset-0" />
      <div className="sun-glow absolute inset-0" />

      <StarLayer stars={STARS.far} className="stars parallax-far absolute -inset-8" />
      <StarLayer stars={STARS.near} className="stars parallax-near absolute -inset-8" />
      <span className="shooting-star left-[70vw] top-[12vh]" />
      <span className="shooting-star shooting-star-2 left-[38vw] top-[6vh]" />

      <div className="parallax-far absolute inset-0">
        <div className="sun-pos">
          <SunBody />
        </div>
        <div className="moon-pos">
          <div className="moon-rise">
            <span className="moon-halo" />
            <Moon />
          </div>
        </div>
      </div>

      {/* A rainbow on some rainy days, opposite the sun */}
      <svg className="rainbow absolute" viewBox="0 0 1000 520" aria-hidden>
        {["#ff4d4d", "#ff9a2e", "#ffd84a", "#4cd964", "#2fb7ff", "#4b5bff", "#8a4bff"].map((c, i) => (
          <path key={c} d={`M${60 + i * 9} 520 A${440 - i * 9} ${440 - i * 9} 0 0 1 ${940 - i * 9} 520`} stroke={c} strokeWidth="9" fill="none" />
        ))}
      </svg>

      {/* Planes: contrails by day, blinking lights by night */}
      <div className="plane plane-day">
        <span className="contrail" />
        <svg viewBox="0 0 24 10" className="plane-body">
          <path d="M1 5 L18 4 L23 5 L18 6 Z M9 4.6 L5 0.5 L7 0.5 L13 4.4 Z M9 5.4 L5 9.5 L7 9.5 L13 5.6 Z M2 5 L0.5 2.5 L2 2.5 L4 4.8 Z" fill="#f4f6fb" />
        </svg>
      </div>
      <div className="plane plane-night">
        <span className="blink blink-red" />
        <span className="blink blink-white" />
      </div>

      <div className="clouds parallax-far absolute inset-0">
        {BACK.map((c, i) => (
          <Cloud key={c.seed} c={c} className={`cl-b${i}`} />
        ))}
      </div>
      <svg className="birds absolute left-0 top-0 h-24 w-40 overflow-visible">
        <Bird x={0} y={20} s={1.1} d={0} />
        <Bird x={30} y={6} s={0.9} d={0.2} />
        <Bird x={52} y={30} s={0.8} d={0.4} />
      </svg>

      <World />

      <div className="clouds parallax-near absolute inset-0">
        {FRONT.map((c, i) => (
          <Cloud key={`${c.seed}-${i}`} c={c} className={`cl-f${i}`} />
        ))}
      </div>

      {/* Weather: shown by data-weather on <html>, changing every two days */}
      <div className="wx-overcast absolute inset-0" />
      <div className="wx-clouds absolute inset-0">
        {OVERCAST.map((c) => (
          <Cloud key={c.seed} c={c} storm />
        ))}
      </div>
      <div className="wx-fog absolute inset-0">
        <span className="fog-band fog-1" />
        <span className="fog-band fog-2" />
        <span className="fog-band fog-3" />
      </div>
      <div className="wx-snowcap absolute inset-x-0 bottom-0 h-[16vh]" />
      <WeatherCanvas />
      <div className="wx-flash absolute inset-0" />
    </div>
  );
}
