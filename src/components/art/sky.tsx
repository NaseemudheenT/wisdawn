/**
 * The live sky behind the whole app.
 * Day: a morning sky; the sun rises from the horizon, its rays turn slowly,
 * soft volumetric clouds drift past and birds fly over.
 * Night: twinkling stars drift, the moon rises (warm near the horizon, silver
 * once high), thin clouds pass and the odd shooting star crosses.
 * Switching theme replays the sunrise or moonrise. All motion stops with Reduce motion.
 * Clouds use SVG fractal-noise displacement, so every cloud has its own natural shape.
 */

const SEEDS = [3, 11, 19, 27, 41, 53];

type CloudSpec = { seed: number; top: string; scale: number; duration: number; delay: number; opacity: number };

const DAY_BACK: CloudSpec[] = [
  { seed: 3, top: "4vh", scale: 0.55, duration: 240, delay: -30, opacity: 0.7 },
  { seed: 19, top: "18vh", scale: 0.42, duration: 280, delay: -150, opacity: 0.6 },
  { seed: 41, top: "30vh", scale: 0.35, duration: 300, delay: -220, opacity: 0.5 },
];
const DAY_FRONT: CloudSpec[] = [
  { seed: 11, top: "-4vh", scale: 0.9, duration: 150, delay: -60, opacity: 0.95 },
  { seed: 27, top: "12vh", scale: 0.7, duration: 170, delay: -120, opacity: 0.9 },
  { seed: 53, top: "48vh", scale: 0.6, duration: 190, delay: -20, opacity: 0.55 },
];
const NIGHT: CloudSpec[] = [
  { seed: 27, top: "6vh", scale: 0.75, duration: 260, delay: -90, opacity: 0.42 },
  { seed: 41, top: "26vh", scale: 0.5, duration: 320, delay: -200, opacity: 0.3 },
];

function Cloud({ c, night }: { c: CloudSpec; night?: boolean }) {
  const top = night ? "#3a3d86" : "#ffffff";
  const shade = night ? "rgb(20 18 60 / 0.6)" : "rgb(150 165 205 / 0.55)";
  const base = night ? "rgb(10 8 40 / 0.5)" : "rgb(90 100 150 / 0.28)";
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

      {/* Morning */}
      <div className="absolute inset-0 dark:hidden">
        <div className="sky-day absolute inset-0" />
        <div className="dawn-glow absolute inset-0" />
        <div className="parallax-far absolute right-[8vw] top-[6vh]">
          <div className="sun-rise">
            <span className="sun-halo" />
            <span className="sun-rays" />
            <span className="sun-disc" />
          </div>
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
        <div className="parallax-near absolute inset-0">
          {DAY_FRONT.map((c) => (
            <Cloud key={c.seed} c={c} />
          ))}
        </div>
      </div>

      {/* Night */}
      <div className="absolute inset-0 hidden dark:block">
        <StarLayer stars={STARS.far} className="parallax-far absolute -inset-8" />
        <StarLayer stars={STARS.near} className="parallax-near absolute -inset-8" />
        <div className="parallax-far absolute right-[10vw] top-[7vh]">
          <div className="moon-rise">
            <span className="moon-halo" />
            <span className="moon-disc">
              <span className="crater left-[22%] top-[26%] size-[18%]" />
              <span className="crater left-[56%] top-[48%] size-[24%]" />
              <span className="crater left-[30%] top-[62%] size-[12%]" />
              <span className="crater left-[62%] top-[20%] size-[10%]" />
              <span className="crater left-[14%] top-[50%] size-[8%]" />
            </span>
          </div>
        </div>
        <span className="shooting-star left-[70vw] top-[12vh]" />
        <span className="shooting-star shooting-star-2 left-[38vw] top-[6vh]" />
        <div className="absolute inset-0">
          {NIGHT.map((c) => (
            <Cloud key={c.seed} c={c} night />
          ))}
        </div>
      </div>
    </div>
  );
}
