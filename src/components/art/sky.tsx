/**
 * The living sky behind the whole app.
 *
 * One sky, four times of day (set on <html data-phase> from the learner's clock):
 * the gradients cross-fade, the sun travels a real arc from sunrise on the left to
 * sunset on the right, and at night the moon crosses in its real phase among the stars.
 * Clouds are drawn by a WebGL shader (cloud-canvas.tsx) as they look in a photograph: soft
 * masses lit from the sun's side, with blue-grey bases and silver edges near the light. The
 * older SVG clouds stay underneath for devices without WebGL.
 * A British city stands on the horizon with its river in front (see world.tsx), and
 * the weather (rain, snow, fog, storms, rainbows) is layered on top. Planes cross by
 * day.
 * All motion stops with Reduce motion.
 */

import { CloudCanvas } from "./cloud-canvas";
import { Moon } from "./moon";
import { WeatherCanvas } from "./weather";
import { World } from "./world";

const SEEDS = [3, 11, 19, 27, 41, 53];

type CloudSpec = {
  seed: number;
  top: string;
  scale: number;
  flat: number;
  duration: number;
  delay: number;
  opacity: number;
};

/*
 * Fair-weather clouds: thin, soft and slow, like a calm day over London.
 * Far clouds are small and pale and drift slowly; nearer ones are a little larger and faster.
 */
const BACK: CloudSpec[] = [
  {
    seed: 3,
    top: "6vh",
    scale: 0.5,
    flat: 0.5,
    duration: 240,
    delay: -30,
    opacity: 0.42,
  },
  {
    seed: 19,
    top: "18vh",
    scale: 0.4,
    flat: 0.45,
    duration: 270,
    delay: -150,
    opacity: 0.36,
  },
  {
    seed: 41,
    top: "28vh",
    scale: 0.32,
    flat: 0.4,
    duration: 300,
    delay: -220,
    opacity: 0.3,
  },
  {
    seed: 27,
    top: "11vh",
    scale: 0.46,
    flat: 0.5,
    duration: 255,
    delay: -90,
    opacity: 0.34,
  },
  {
    seed: 53,
    top: "23vh",
    scale: 0.36,
    flat: 0.42,
    duration: 290,
    delay: -190,
    opacity: 0.28,
  },
];
const FRONT: CloudSpec[] = [
  {
    seed: 11,
    top: "0vh",
    scale: 0.78,
    flat: 0.55,
    duration: 150,
    delay: -40,
    opacity: 0.55,
  },
  {
    seed: 27,
    top: "14vh",
    scale: 0.6,
    flat: 0.5,
    duration: 170,
    delay: -110,
    opacity: 0.48,
  },
  {
    seed: 53,
    top: "34vh",
    scale: 0.5,
    flat: 0.45,
    duration: 190,
    delay: -20,
    opacity: 0.32,
  },
  {
    seed: 19,
    top: "5vh",
    scale: 0.66,
    flat: 0.5,
    duration: 165,
    delay: -80,
    opacity: 0.45,
  },
];
/** A light, even cloud layer for cloudy, rainy and snowy days: grey, but never heavy. */
const OVERCAST: CloudSpec[] = [
  {
    seed: 3,
    top: "-8vh",
    scale: 1.15,
    flat: 0.55,
    duration: 160,
    delay: -10,
    opacity: 0.6,
  },
  {
    seed: 19,
    top: "-3vh",
    scale: 1,
    flat: 0.5,
    duration: 190,
    delay: -90,
    opacity: 0.55,
  },
  {
    seed: 41,
    top: "9vh",
    scale: 0.85,
    flat: 0.5,
    duration: 210,
    delay: -140,
    opacity: 0.45,
  },
  {
    seed: 53,
    top: "18vh",
    scale: 0.7,
    flat: 0.45,
    duration: 180,
    delay: -50,
    opacity: 0.38,
  },
];

/** Thin, high streaks of ice cloud, the first thing you notice on a calm clear day. */
function Cirrus() {
  return (
    <div className="cirrus absolute inset-x-0 top-0 h-[45vh]" aria-hidden>
      <span
        className="cirrus-streak"
        style={{
          top: "7vh",
          left: "8%",
          width: "38vw",
          rotate: "-4deg",
          animationDelay: "-40s",
        }}
      />
      <span
        className="cirrus-streak"
        style={{
          top: "15vh",
          left: "52%",
          width: "30vw",
          rotate: "-2deg",
          animationDelay: "-120s",
        }}
      />
      <span
        className="cirrus-streak"
        style={{
          top: "24vh",
          left: "28%",
          width: "22vw",
          rotate: "-6deg",
          animationDelay: "-200s",
        }}
      />
      <span
        className="cirrus-streak cirrus-thin"
        style={{
          top: "4vh",
          left: "62%",
          width: "26vw",
          rotate: "-3deg",
          animationDelay: "-80s",
        }}
      />
    </div>
  );
}

function Cloud({
  c,
  className,
  storm,
}: {
  c: CloudSpec;
  className?: string;
  storm?: boolean;
}) {
  const top = storm ? "var(--storm-top)" : "var(--cloud-top)";
  const shade = storm ? "var(--storm-shade)" : "var(--cloud-shade)";
  const base = storm ? "var(--storm-base)" : "var(--cloud-base)";
  return (
    <div
      className={`sky-cloud ${className ?? ""}`}
      style={{
        top: c.top,
        opacity: c.opacity,
        animationDuration: `calc(${c.duration}s / var(--wind, 1))`,
        animationDelay: `${c.delay}s`,
      }}
    >
      <div
        style={{
          transform: `scale(${c.scale}, ${c.scale * c.flat})`,
          transformOrigin: "0 0",
        }}
      >
        <div className="relative h-[300px] w-[560px]">
          <span
            className="cloud-puff"
            style={{
              boxShadow: `560px 300px 34px -18px ${top}`,
              filter: `url(#cb${c.seed})`,
            }}
          />
          <span
            className="cloud-puff"
            style={{
              boxShadow: `560px 340px 70px -58px ${shade}`,
              filter: `url(#cm${c.seed})`,
              left: "-540px",
            }}
          />
          <span
            className="cloud-puff"
            style={{
              boxShadow: `560px 372px 60px -96px ${base}`,
              filter: `url(#cf${c.seed})`,
              left: "-540px",
            }}
          />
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
    Array.from({ length: n }, () => ({
      x: rand() * 100,
      y: rand() * 70,
      r: rand() * big + 0.25,
      o: rand() * 0.6 + 0.25,
      d: (rand() * 4).toFixed(2),
    }));
  return { far: make(150, 0.9), near: make(55, 1.6) };
})();

function StarLayer({
  stars,
  className,
}: {
  stars: typeof STARS.far;
  className: string;
}) {
  return (
    <div className={className}>
      <div className="flex h-full w-[200%] animate-drift">
        {[0, 1].map((copy) => (
          <svg
            key={copy}
            className="h-full w-1/2"
            aria-hidden
            preserveAspectRatio="none"
          >
            {stars.map((st, i) => (
              <circle
                key={i}
                cx={`${st.x}%`}
                cy={`${st.y}%`}
                r={st.r}
                fill="#fff"
                opacity={st.o}
                className="animate-twinkle"
                style={{ animationDelay: `${st.d}s` }}
              />
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}

/** The sun with bloom, soft rays and a faint lens flare. Its colour follows the time of day. */
function Bird({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  return (
    <svg x={x} y={y} width={22 * s} height={10 * s} viewBox="0 0 22 10" overflow="visible">
      <path
        className="bird-wing"
        style={{ animationDelay: `${d}s` }}
        d="M1 3 Q6 0 11 6 Q16 0 21 3"
        fill="none"
        stroke="var(--bird, #4b4f80)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SunBody() {
  return (
    <div className="sun">
      <span className="sun-halo" />
      <span className="sun-rays" />
      <span className="sun-disc" />
      <span className="sun-flare">
        <span
          className="hex"
          style={{
            left: 170,
            top: 110,
            width: 54,
            height: 54,
            background:
              "radial-gradient(circle, rgb(160 220 255 / 0.22), rgb(160 220 255 / 0.06) 70%, transparent)",
          }}
        />
        <span
          style={{
            left: 300,
            top: 196,
            width: 110,
            height: 110,
            background:
              "radial-gradient(circle, transparent 52%, rgb(255 226 170 / 0.14) 66%, transparent 74%)",
          }}
        />
        <span
          style={{
            left: 420,
            top: 274,
            width: 26,
            height: 26,
            background:
              "radial-gradient(circle, rgb(140 255 220 / 0.3), transparent 70%)",
          }}
        />
        <span
          className="hex"
          style={{
            left: 560,
            top: 366,
            width: 84,
            height: 84,
            background:
              "radial-gradient(circle, rgb(140 180 255 / 0.13), rgb(140 180 255 / 0.04) 70%, transparent)",
          }}
        />
      </span>
    </div>
  );
}

export function Sky() {
  return (
    <div
      className="sky pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          {SEEDS.map((seed) => (
            <g key={seed}>
              <filter id={`cb${seed}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.014 0.022"
                  numOctaves="4"
                  seed={seed}
                />
                <feDisplacementMap in="SourceGraphic" scale="130" />
              </filter>
              <filter id={`cm${seed}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.011"
                  numOctaves="2"
                  seed={seed}
                />
                <feDisplacementMap in="SourceGraphic" scale="150" />
              </filter>
              <filter id={`cf${seed}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.011"
                  numOctaves="2"
                  seed={seed}
                />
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

      <StarLayer
        stars={STARS.far}
        className="stars parallax-far absolute -inset-8"
      />
      <StarLayer
        stars={STARS.near}
        className="stars parallax-near absolute -inset-8"
      />
      <span className="comet" />
      <span className="life shooting-star left-[70vw] top-[12vh]" />
      <span className="life shooting-star shooting-star-2 left-[38vw] top-[6vh]" />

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
        {[
          "#ff4d4d",
          "#ff9a2e",
          "#ffd84a",
          "#4cd964",
          "#2fb7ff",
          "#4b5bff",
          "#8a4bff",
        ].map((c, i) => (
          <path
            key={c}
            d={`M${60 + i * 9} 520 A${440 - i * 9} ${440 - i * 9} 0 0 1 ${940 - i * 9} 520`}
            stroke={c}
            strokeWidth="9"
            fill="none"
          />
        ))}
      </svg>

      {/* Planes: contrails by day, blinking lights by night */}
      <div className="life plane plane-day">
        <span className="contrail" />
        <svg viewBox="0 0 24 10" className="plane-body">
          <path
            d="M1 5 L18 4 L23 5 L18 6 Z M9 4.6 L5 0.5 L7 0.5 L13 4.4 Z M9 5.4 L5 9.5 L7 9.5 L13 5.6 Z M2 5 L0.5 2.5 L2 2.5 L4 4.8 Z"
            fill="#f4f6fb"
          />
        </svg>
      </div>
      <div className="life plane plane-night">
        <span className="blink blink-red" />
        <span className="blink blink-white" />
      </div>

      <Cirrus />
      <CloudCanvas />
      <div className="clouds parallax-far absolute inset-0">
        {BACK.map((c, i) => (
          <Cloud key={c.seed} c={c} className={`cl-b${i}`} />
        ))}
      </div>

      {/* Birds in the morning and by day: one flock near, one far */}
      <svg className="life birds absolute left-0 top-0 h-24 w-40 overflow-visible">
        <Bird x={0} y={20} s={1.1} d={0} />
        <Bird x={30} y={6} s={0.9} d={0.2} />
        <Bird x={52} y={30} s={0.8} d={0.4} />
        <Bird x={78} y={14} s={0.7} d={0.1} />
      </svg>
      <svg className="life birds birds-far absolute left-0 top-0 h-16 w-28 overflow-visible">
        <Bird x={0} y={10} s={0.6} d={0.3} />
        <Bird x={16} y={2} s={0.5} d={0.1} />
        <Bird x={30} y={14} s={0.55} d={0.5} />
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
