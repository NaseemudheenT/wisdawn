/**
 * The live sky behind the whole app.
 * Day: a morning sky; the sun rises from the horizon with a bright bloom, soft
 * crepuscular rays and a faint lens flare; volumetric clouds drift past (near ones
 * faster) and birds fly over. The London skyline stands on the horizon, the Eye turning.
 * Night: twinkling stars drift, the moon rises in tonight's real phase (warm near the
 * horizon, silver once high), thin clouds pass and the odd shooting star crosses.
 * Switching theme replays the sunrise or moonrise. All motion stops with Reduce motion.
 * Clouds use SVG fractal-noise displacement, so every cloud has its own natural shape.
 */

import { Moon } from "./moon";
import { London } from "./scenes";
import { WeatherCanvas } from "./weather";

const SEEDS = [3, 11, 19, 27, 41, 53];

type CloudSpec = { seed: number; top: string; scale: number; duration: number; delay: number; opacity: number };

/* Near clouds move faster than far ones, as they do in a real sky. */
const DAY_BACK: CloudSpec[] = [
  { seed: 3, top: "4vh", scale: 0.55, duration: 130, delay: -20, opacity: 0.72 },
  { seed: 19, top: "18vh", scale: 0.42, duration: 150, delay: -95, opacity: 0.62 },
  { seed: 41, top: "30vh", scale: 0.35, duration: 165, delay: -140, opacity: 0.52 },
];
const DAY_FRONT: CloudSpec[] = [
  { seed: 11, top: "-4vh", scale: 0.9, duration: 70, delay: -28, opacity: 0.95 },
  { seed: 27, top: "12vh", scale: 0.7, duration: 82, delay: -62, opacity: 0.9 },
  { seed: 53, top: "44vh", scale: 0.6, duration: 95, delay: -10, opacity: 0.6 },
];
const NIGHT: CloudSpec[] = [
  { seed: 27, top: "6vh", scale: 0.75, duration: 120, delay: -40, opacity: 0.42 },
  { seed: 41, top: "26vh", scale: 0.5, duration: 150, delay: -100, opacity: 0.3 },
  { seed: 11, top: "40vh", scale: 0.6, duration: 135, delay: -10, opacity: 0.24 },
];

type Tone = "day" | "evening" | "night" | "storm";
const CLOUD_TONES: Record<Tone, [string, string, string]> = {
  day: ["#ffffff", "rgb(150 165 205 / 0.55)", "rgb(90 100 150 / 0.28)"],
  evening: ["#ffd9a8", "rgb(86 92 150 / 0.6)", "rgb(40 44 96 / 0.5)"],
  night: ["#3a3d86", "rgb(20 18 60 / 0.6)", "rgb(10 8 40 / 0.5)"],
  storm: ["#a9b3c6", "rgb(70 80 104 / 0.7)", "rgb(40 46 64 / 0.6)"],
};

function Cloud({ c, tone = "day" }: { c: CloudSpec; tone?: Tone }) {
  const [top, shade, base] = CLOUD_TONES[tone];
  return (
    <div className="sky-cloud" style={{ top: c.top, opacity: c.opacity, animationDuration: `${c.duration}s`, animationDelay: `${c.delay}s` }}>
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

/** Heavy cloud bank that rolls in with cloudy, rainy, stormy and snowy weather. */
const OVERCAST: CloudSpec[] = [
  { seed: 3, top: "-10vh", scale: 1.25, duration: 90, delay: -10, opacity: 0.92 },
  { seed: 19, top: "-6vh", scale: 1.1, duration: 105, delay: -55, opacity: 0.9 },
  { seed: 41, top: "8vh", scale: 0.95, duration: 120, delay: -80, opacity: 0.8 },
  { seed: 53, top: "18vh", scale: 0.8, duration: 100, delay: -30, opacity: 0.7 },
];

const STARS = (() => {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const make = (n: number, big: number) =>
    Array.from({ length: n }, () => ({ x: rand() * 100, y: rand() * 100, r: rand() * big + 0.25, o: rand() * 0.6 + 0.25, d: (rand() * 4).toFixed(2) }));
  return { far: make(140, 0.9), near: make(50, 1.6) };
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

export function Sky() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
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

      {/* Morning: the sun rises in the east, warm light on the horizon */}
      <div className="phase-morning absolute inset-0">
        <div className="sky-day absolute inset-0" />
        <div className="dawn-glow absolute inset-0" />
        <div className="parallax-far absolute right-[8vw] top-[6vh]">
          <SunBody className="sun-rise" />
        </div>
        <div className="parallax-far absolute inset-0">
          {DAY_BACK.map((c) => (
            <Cloud key={c.seed} c={c} />
          ))}
        </div>
        <svg className="birds absolute left-0 top-0 h-24 w-40 overflow-visible">
          <Bird x={0} y={20} s={1.1} d={0} />
          <Bird x={30} y={6} s={0.9} d={0.2} />
          <Bird x={52} y={30} s={0.8} d={0.4} />
        </svg>
        <div className="sky-city parallax-near absolute -inset-x-10 bottom-0 h-[30vh] min-h-[200px] opacity-80 [mask-image:linear-gradient(to_bottom,transparent,black_38%)]">
          <London time="day" celestial={false} height="100%" />
        </div>
        <div className="parallax-near absolute inset-0">
          {DAY_FRONT.map((c) => (
            <Cloud key={c.seed} c={c} />
          ))}
        </div>
      </div>

      {/* Day: high sun, deep blue overhead, bright clouds */}
      <div className="phase-day absolute inset-0">
        <div className="sky-noon absolute inset-0" />
        <div className="parallax-far absolute right-[24vw] top-[3vh]">
          <SunBody className="sun-high" />
        </div>
        <div className="parallax-far absolute inset-0">
          {DAY_BACK.map((c) => (
            <Cloud key={c.seed} c={c} />
          ))}
        </div>
        <svg className="birds absolute left-0 top-0 h-24 w-40 overflow-visible">
          <Bird x={0} y={20} s={1.1} d={0} />
          <Bird x={30} y={6} s={0.9} d={0.2} />
        </svg>
        <div className="sky-city parallax-near absolute -inset-x-10 bottom-0 h-[30vh] min-h-[200px] opacity-80 [mask-image:linear-gradient(to_bottom,transparent,black_38%)]">
          <London time="day" celestial={false} height="100%" />
        </div>
        <div className="parallax-near absolute inset-0">
          {DAY_FRONT.map((c) => (
            <Cloud key={c.seed} c={c} />
          ))}
        </div>
      </div>

      {/* Evening: the sun sets in the west, gold on the horizon, the first stars appear */}
      <div className="phase-evening absolute inset-0">
        <div className="sky-dusk absolute inset-0" />
        <StarLayer stars={STARS.near} className="dusk-stars absolute -inset-8" />
        <div className="parallax-far absolute bottom-[24vh] left-[12vw]">
          <SunBody className="sun-set" />
        </div>
        <div className="parallax-far absolute inset-0">
          {DAY_BACK.map((c) => (
            <Cloud key={c.seed} c={c} tone="evening" />
          ))}
        </div>
        <div className="sky-city parallax-near absolute -inset-x-10 bottom-0 h-[30vh] min-h-[200px] opacity-95 [mask-image:linear-gradient(to_bottom,transparent,black_38%)]">
          <London time="evening" celestial={false} height="100%" />
        </div>
        <div className="parallax-near absolute inset-0">
          {DAY_FRONT.slice(0, 2).map((c) => (
            <Cloud key={c.seed} c={c} tone="evening" />
          ))}
        </div>
      </div>

      {/* Night */}
      <div className="phase-night absolute inset-0">
        <StarLayer stars={STARS.far} className="parallax-far absolute -inset-8" />
        <StarLayer stars={STARS.near} className="parallax-near absolute -inset-8" />
        <div className="parallax-far absolute right-[10vw] top-[7vh]">
          <div className="moon-rise">
            <span className="moon-halo" />
            <Moon />
          </div>
        </div>
        <span className="shooting-star left-[70vw] top-[12vh]" />
        <span className="shooting-star shooting-star-2 left-[38vw] top-[6vh]" />
        <div className="absolute inset-0">
          {NIGHT.map((c) => (
            <Cloud key={c.seed} c={c} tone="night" />
          ))}
        </div>
        <div className="sky-city parallax-near absolute -inset-x-10 bottom-0 h-[30vh] min-h-[200px] opacity-90 [mask-image:linear-gradient(to_bottom,transparent,black_38%)]">
          <London time="night" celestial={false} height="100%" />
        </div>
      </div>

      {/* Weather: shown by data-weather on <html>, changing every two days */}
      <div className="wx-overcast absolute inset-0" />
      <div className="wx-clouds absolute inset-0">
        {OVERCAST.map((c) => (
          <Cloud key={c.seed} c={c} tone="storm" />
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

/** The sun with bloom, soft rays and a faint lens flare. */
function SunBody({ className }: { className: string }) {
  return (
    <div className={className}>
      <span className="sun-halo" />
      <span className="sun-rays" />
      <span className="sun-disc" />
      {/* Lens flare: ghosts along the line from the sun through the centre of the view. */}
      <span className="sun-flare">
        <span className="hex" style={{ left: -170, top: 110, width: 54, height: 54, background: "radial-gradient(circle, rgb(160 220 255 / 0.22), rgb(160 220 255 / 0.06) 70%, transparent)" }} />
        <span style={{ left: -300, top: 196, width: 110, height: 110, background: "radial-gradient(circle, transparent 52%, rgb(255 226 170 / 0.14) 66%, transparent 74%)" }} />
        <span style={{ left: -420, top: 274, width: 26, height: 26, background: "radial-gradient(circle, rgb(140 255 220 / 0.3), transparent 70%)" }} />
        <span className="hex" style={{ left: -560, top: 366, width: 84, height: 84, background: "radial-gradient(circle, rgb(140 180 255 / 0.13), rgb(140 180 255 / 0.04) 70%, transparent)" }} />
      </span>
    </div>
  );
}
