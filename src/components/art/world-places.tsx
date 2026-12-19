import type { ReactNode } from "react";

/**
 * Places around the world, each with the landmarks that make it itself, drawn in the same three layers as the
 * course cities (far, mid, near; ground at y=300, 1440 wide). Windows glow at dusk through `w-win`.
 *
 * India: New Delhi (India Gate, Qutub Minar, the Lotus Temple, Rashtrapati Bhavan), Agra (the Taj Mahal and its
 * minarets, the red walls of Agra Fort) and Kochi in Kerala (Chinese fishing nets, St Francis Church, palms).
 * New York, Dubai, Tokyo, Sydney, Cairo and Rome.
 */
type P = { id: string };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Low city blocks between the landmarks, with windows. */
function City({ seed, from = -1500, to = 2940, min = 26, max = 64, flat = true }: { seed: number; from?: number; to?: number; min?: number; max?: number; flat?: boolean }) {
  const r = rng(seed);
  const out: ReactNode[] = [];
  const wins: ReactNode[] = [];
  let x = from;
  let i = 0;
  while (x < to) {
    const w = 22 + r() * 38;
    const h = min + r() * (max - min);
    out.push(<rect key={i} x={x} y={300 - h} width={w} height={h} />);
    if (!flat && r() < 0.3) out.push(<path key={`r${i}`} d={`M${x} ${300 - h} l${w / 2} -8 l${w / 2} 8 Z`} />);
    const n = Math.floor((w * h) / 320);
    for (let k = 0; k < n; k += 1)
      if (r() < 0.5) wins.push(<rect key={`${i}-${k}`} className={r() < 0.08 ? "w-win-t" : undefined} x={x + 4 + r() * (w - 9)} y={300 - h + 6 + r() * (h - 14)} width="3" height="4" />);
    x += w + 3;
    i += 1;
  }
  return (
    <>
      <g>{out}</g>
      <g className="w-win">{wins}</g>
    </>
  );
}

/** A palm tree (Kochi, Dubai, Cairo, Sydney). */
const Palm = ({ x, h, lean = 0 }: { x: number; h: number; lean?: number }) => (
  <g>
    <path d={`M${x} 300 Q${x + lean * 0.6} ${300 - h / 2} ${x + lean} ${300 - h}`} strokeWidth="4" stroke="currentColor" fill="none" />
    {[-60, -25, 15, 55, 95, 140].map((a) => {
      const rad = (a * Math.PI) / 180;
      const tx = x + lean;
      const ty = 300 - h;
      return <path key={a} d={`M${tx} ${ty} Q${tx + Math.cos(rad) * 16} ${ty - 8 + Math.sin(rad) * 6} ${tx + Math.cos(rad) * 28} ${ty + 6 + Math.sin(rad) * 10}`} strokeWidth="3" stroke="currentColor" fill="none" strokeLinecap="round" />;
    })}
  </g>
);

/* ---------------------------------------------------------------------------------------------- */

/** New Delhi: Rashtrapati Bhavan's dome, the Qutub Minar, India Gate on Kartavya Path, and the Lotus Temple. */
export function Delhi({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.9">
        <City seed={501} max={56} />
        {/* Rashtrapati Bhavan: long front, central dome, chhatris */}
        <rect x="40" y="232" width="320" height="68" />
        <rect x="150" y="214" width="100" height="20" />
        <path d="M168 214 A32 26 0 0 1 232 214 Z" />
        <rect x="198" y="176" width="4" height="14" />
        {[70, 110, 290, 330].map((cx) => (
          <path key={cx} d={`M${cx - 10} 232 A10 9 0 0 1 ${cx + 10} 232 Z`} />
        ))}
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* Qutub Minar: a fluted tower narrowing in five storeys with balconies */}
        <path d="M486 300 L494 170 L500 60 L506 60 L512 170 L520 300 Z" />
        {[250, 200, 150, 104].map((y, i) => (
          <rect key={y} x={487 + i * 2} y={y} width={32 - i * 4} height="4" />
        ))}
        <path d="M498 60 L503 44 L508 60 Z" />
        {/* Humayun's Tomb: arches and a white dome */}
        <rect x="1180" y="244" width="170" height="56" />
        <rect x="1220" y="222" width="90" height="24" />
        <path d="M1234 222 A31 34 0 0 1 1296 222 Z" />
        <rect x="1263" y="176" width="4" height="14" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* India Gate: the war memorial arch */}
        <path d="M700 300 V168 H810 V300 H780 V230 A25 28 0 0 0 730 230 V300 Z" />
        <rect x="694" y="156" width="122" height="14" />
        <rect x="712" y="138" width="86" height="20" />
        <path d="M730 138 A25 14 0 0 1 780 138 Z" />
        {/* The Lotus Temple: petals opening */}
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
          <path key={k} d={`M${1000 + k * 26} 300 Q${1000 + k * 30} ${236 - (3 - Math.abs(k)) * 9} ${1000 + k * 26 + (k < 0 ? 22 : k > 0 ? -22 : 0)} ${222 - (3 - Math.abs(k)) * 10} Q${1012 + k * 22} ${262} ${1012 + k * 26} 300 Z`} />
        ))}
      </g>
      <g className="w-win">
        <rect x="751" y="186" width="8" height="8" rx="4" />
        <rect className="w-win-t" x="501" y="120" width="4" height="5" />
      </g>
    </>
  );
}

/** Agra: the Taj Mahal with its four minarets and side mosques, and the red walls of Agra Fort. */
export function Agra({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        <City seed={511} max={44} />
        {/* Agra Fort: red sandstone walls and towers */}
        <rect x="-40" y="244" width="330" height="56" />
        {[0, 60, 120, 180, 240].map((x) => (
          <g key={x}>
            <rect x={x} y="226" width="26" height="22" />
            <path d={`M${x - 2} 226 A15 12 0 0 1 ${x + 28} 226 Z`} />
          </g>
        ))}
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* The mosque and the guest house on either side */}
        {[470, 1000].map((x) => (
          <g key={x}>
            <rect x={x} y="246" width="110" height="54" />
            <path d={`M${x + 34} 246 A21 20 0 0 1 ${x + 76} 246 Z`} />
            <path d={`M${x + 8} 246 A9 8 0 0 1 ${x + 26} 246 Z M${x + 84} 246 A9 8 0 0 1 ${x + 102} 246 Z`} />
          </g>
        ))}
      </g>
      <g fill={`url(#${id}near)`}>
        {/* The plinth, the main tomb with its great arch (iwan), the onion dome and finial */}
        <rect x="610" y="272" width="380" height="28" />
        <path d="M690 272 V196 L702 188 H898 L910 196 V272 Z" />
        <path d="M750 196 A50 66 0 0 1 850 196 Z" />
        <path d="M746 196 C744 150 768 120 800 104 C832 120 856 150 854 196 Z" />
        <rect x="798" y="78" width="4" height="28" />
        <circle cx="800" cy="76" r="3" />
        {[716, 866].map((cx) => (
          <path key={cx} d={`M${cx - 12} 196 A12 14 0 0 1 ${cx + 12} 196 Z`} />
        ))}
        {/* Four minarets */}
        {[628, 668, 932, 972].map((x) => (
          <g key={x}>
            <path d={`M${x - 6} 272 L${x - 4} 150 H${x + 4} L${x + 6} 272 Z`} />
            {[230, 190].map((y) => (
              <rect key={y} x={x - 8} y={y} width="16" height="3" />
            ))}
            <path d={`M${x - 7} 150 A7 9 0 0 1 ${x + 7} 150 Z`} />
          </g>
        ))}
      </g>
      <g className="w-win">
        <path d="M784 272 V232 A16 18 0 0 1 816 232 V272 Z" opacity="0.6" />
      </g>
    </>
  );
}

/** Kochi, Kerala: Chinese fishing nets on the shore, St Francis Church, coconut palms and boats. */
export function Kochi({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        <City seed={521} max={40} flat={false} />
        {/* Hills of the Western Ghats far away */}
        <path d="M-200 300 C0 250 200 236 420 256 C620 230 860 226 1080 250 C1260 232 1440 240 1700 266 V300 Z" opacity="0.6" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* St Francis Church: stepped gable façade */}
        <rect x="320" y="232" width="110" height="68" />
        <path d="M320 232 L340 218 L352 218 L360 202 L390 202 L398 218 L410 218 L430 232 Z" />
        <rect x="372" y="190" width="6" height="14" />
        {/* Kerala-style roofs */}
        {[560, 640].map((x) => (
          <path key={x} d={`M${x} 300 V262 H${x + 60} V300 Z M${x - 10} 264 L${x + 30} 236 L${x + 70} 264 Z`} />
        ))}
      </g>
      <g fill={`url(#${id}near)`}>
        {/* Chinese fishing nets: a tall cantilever frame with the net hanging low */}
        {[860, 1100].map((x, i) => (
          <g key={x} stroke={`url(#${id}near)`} fill="none" strokeWidth="3" strokeLinecap="round">
            <path d={`M${x} 300 L${x + 70} ${140 + i * 10}`} />
            <path d={`M${x + 20} 300 L${x + 70} ${140 + i * 10}`} />
            <path d={`M${x + 70} ${140 + i * 10} L${x + 170} ${236 + i * 6}`} />
            <path d={`M${x + 70} ${140 + i * 10} L${x - 20} ${196 + i * 8}`} />
            <path d={`M${x + 120} ${190 + i * 8} L${x + 210} ${238 + i * 6} M${x + 140} ${214 + i * 7} L${x + 150} ${262}`} strokeWidth="1.5" />
            <path d={`M${x + 130} ${252} Q${x + 175} ${282} ${x + 220} ${250}`} strokeWidth="1.2" />
          </g>
        ))}
        {/* Coconut palms along the shore */}
        <g stroke="none">
          {[
            [80, 120, 10],
            [180, 150, -14],
            [250, 104, 8],
            [470, 136, 12],
            [760, 118, -10],
            [1330, 140, -12],
            [1400, 110, 8],
          ].map(([x, h, lean]) => (
            <g key={x} style={{ color: "var(--w-near)" }}>
              <Palm x={x} h={h} lean={lean} />
            </g>
          ))}
        </g>
      </g>
      <g className="w-win">
        <rect x="370" y="250" width="6" height="12" rx="3" />
      </g>
    </>
  );
}

/** New York: the Statue of Liberty, the Empire State and Chrysler buildings, One World Trade Center, the Brooklyn Bridge. */
export function NewYork({ id }: P) {
  const r = rng(531);
  const towers = Array.from({ length: 14 }, (_, i) => ({ x: 360 + i * 70 + r() * 20, w: 30 + r() * 26, h: 110 + r() * 120 }));
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.9">
        <City seed={533} min={40} max={110} />
      </g>
      <g fill={`url(#${id}mid)`}>
        {towers.map((t, i) => (
          <rect key={i} x={t.x} y={300 - t.h} width={t.w} height={t.h} />
        ))}
        {/* Empire State Building: setbacks and the mast */}
        <path d="M760 300 V140 H770 V110 H778 V86 H794 V110 H802 V140 H812 V300 Z" />
        <rect x="784" y="40" width="4" height="48" />
        {/* Chrysler Building: the stepped crown */}
        <path d="M660 300 V150 H700 V300 Z M662 150 C664 128 672 112 680 98 C688 112 696 128 698 150 Z" />
        <rect x="679" y="74" width="2" height="26" />
        {/* One World Trade Center: tapering glass and the spire */}
        <path d="M1030 300 V110 L1044 96 H1064 L1078 110 V300 Z" />
        <rect x="1053" y="34" width="2" height="64" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* The Statue of Liberty on Liberty Island */}
        <path d="M110 300 L120 268 H190 L200 300 Z" />
        <rect x="140" y="236" width="30" height="32" />
        <path d="M146 236 C146 210 150 190 156 178 L162 178 C166 196 166 214 164 236 Z" />
        <circle cx="158" cy="172" r="6" />
        <path d="M152 166 L150 158 M156 165 L156 156 M161 165 L163 157 M164 168 L169 162" stroke={`url(#${id}near)`} strokeWidth="1.5" />
        <path d="M162 186 L172 150 L176 151 L167 188 Z" />
        <path d="M169 146 L178 146 L175 138 Z" />
        {/* The Brooklyn Bridge: Gothic towers and cables */}
        <rect x="1180" y="282" width="280" height="6" />
        {[1230, 1380].map((x) => (
          <g key={x}>
            <path d={`M${x} 288 V190 H${x + 30} V288 H${x + 22} V230 A7 10 0 0 0 ${x + 8} 230 V288 Z`} />
          </g>
        ))}
        <path d="M1180 282 Q1205 250 1230 192 M1260 192 Q1320 264 1380 192 M1410 192 Q1440 250 1470 282" stroke={`url(#${id}near)`} strokeWidth="1.6" fill="none" />
      </g>
      <g className="w-win">
        {towers.flatMap((t, i) =>
          Array.from({ length: Math.floor(t.h / 24) }, (_, k) => <rect key={`${i}-${k}`} className={k % 5 === 2 ? "w-win-t" : undefined} x={t.x + 5} y={300 - t.h + 10 + k * 22} width={t.w - 10} height="3" />),
        )}
        <rect x="174" y="139" width="3" height="4" />
      </g>
    </>
  );
}

/** Dubai: the Burj Khalifa, the Burj Al Arab, the Museum of the Future and the Dubai Frame. */
export function Dubai({ id }: P) {
  const r = rng(541);
  const towers = Array.from({ length: 10 }, (_, i) => ({ x: 120 + i * 120 + r() * 30, w: 26 + r() * 24, h: 110 + r() * 110 }));
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        <City seed={543} min={30} max={70} />
        {/* Dunes beyond the city */}
        <path d="M-200 300 C100 270 300 262 520 280 C760 262 1000 258 1240 276 C1420 266 1600 270 1700 284 V300 Z" opacity="0.5" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {towers.map((t, i) => (
          <path key={i} d={i % 2 ? `M${t.x} 300 V${300 - t.h} L${t.x + t.w} ${300 - t.h + 20} V300 Z` : `M${t.x} 300 V${300 - t.h + 10} Q${t.x + t.w / 2} ${300 - t.h - 6} ${t.x + t.w} ${300 - t.h + 10} V300 Z`} />
        ))}
        {/* The Dubai Frame */}
        <path d="M300 300 V150 H380 V300 H366 V170 H314 V300 Z" />
        {/* The Museum of the Future: a silver torus */}
        <path fillRule="evenodd" d="M1026 246 a54 40 0 1 0 108 0 a54 40 0 1 0 -108 0 Z M1056 246 a24 16 0 1 0 48 0 a24 16 0 1 0 -48 0 Z" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* Burj Khalifa: stepped wings rising into the spire */}
        <path d="M640 300 V230 H650 V170 H660 V112 H668 V70 H674 V40 L678 6 L682 40 H688 V70 H696 V112 H704 V170 H714 V230 H724 V300 Z" />
        {/* Burj Al Arab: the sail on its own island */}
        <path d="M1250 300 V120 C1300 150 1336 210 1346 300 Z" />
        <rect x="1246" y="96" width="4" height="204" />
        <path d="M1250 186 H1290" stroke={`url(#${id}near)`} strokeWidth="2" />
        <g style={{ color: "var(--w-near)" }}>
          <Palm x={520} h={90} lean={8} />
          <Palm x={880} h={100} lean={-10} />
        </g>
      </g>
      <g className="w-win">
        {towers.flatMap((t, i) =>
          Array.from({ length: Math.floor(t.h / 22) }, (_, k) => <rect key={`${i}-${k}`} className={k % 4 === 1 ? "w-win-t" : undefined} x={t.x + 5} y={300 - t.h + 22 + k * 20} width={t.w - 10} height="2.5" />),
        )}
        <circle cx="678" cy="10" r="2.4" />
        <path d="M1062 240 h36" stroke="currentColor" strokeWidth="2" />
      </g>
    </>
  );
}

/** Tokyo: Mount Fuji in the distance, Tokyo Tower, the Skytree and a five-storey pagoda. */
export function Tokyo({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.75">
        {/* Mount Fuji with its snow cap */}
        <path d="M-60 300 L260 150 C280 140 300 140 320 150 L640 300 Z" />
        <path d="M240 160 L260 150 C280 140 300 140 320 150 L340 160 L320 170 L300 162 L280 172 L262 164 Z" fill="#fff" opacity="0.7" />
        <City seed={551} from={500} min={30} max={80} />
      </g>
      <g fill={`url(#${id}mid)`}>
        <City seed={553} from={-1500} to={2940} min={24} max={54} />
        {/* The Tokyo Skytree */}
        <path d="M1150 300 L1160 120 H1170 L1180 300 Z" />
        <rect x="1154" y="150" width="22" height="10" />
        <rect x="1156" y="96" width="18" height="10" />
        <rect x="1164" y="28" width="2" height="70" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* Tokyo Tower: a lattice tower with two observation decks */}
        <path d="M720 300 C734 250 748 196 756 120 L762 40 L768 120 C776 196 790 250 804 300 H786 C778 276 770 266 762 266 C754 266 746 276 738 300 Z" />
        <rect x="740" y="194" width="44" height="10" />
        <rect x="750" y="120" width="24" height="7" />
        {/* A five-storey pagoda */}
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <path d={`M${430 + k * 4} ${290 - k * 26} H${490 - k * 4} L${502 - k * 3} ${296 - k * 26} H${418 + k * 3} Z`} />
            <rect x={442 + k * 3} y={270 - k * 26} width={36 - k * 6} height="20" />
          </g>
        ))}
        <rect x="458" y="140" width="4" height="30" />
      </g>
      <g className="w-win">
        <rect x="754" y="196" width="16" height="4" />
        <rect className="w-win-t" x="1158" y="152" width="14" height="4" />
      </g>
    </>
  );
}

/** Sydney: the Opera House sails, the Harbour Bridge arch and Sydney Tower. */
export function Sydney({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.9">
        <City seed={561} min={40} max={120} />
        {/* Sydney Tower */}
        <rect x="560" y="80" width="6" height="220" />
        <path d="M548 100 H578 L574 126 H552 Z" />
        <rect x="562" y="50" width="2" height="32" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* The Harbour Bridge: the great steel arch */}
        <rect x="760" y="250" width="620" height="8" />
        <path d="M800 258 Q1070 60 1340 258 H1322 Q1070 86 818 258 Z" />
        {/* hangers from the arch down to the deck */}
        {[860, 920, 980, 1040, 1100, 1160, 1220, 1280].map((x) => {
          const t = (x - 800) / 540;
          const y = (1 - t) * (1 - t) * 258 + 2 * t * (1 - t) * 60 + t * t * 258;
          return <rect key={x} x={x} y={y} width="2" height={Math.max(0, 250 - y)} />;
        })}
        {[780, 1340].map((x) => (
          <rect key={x} x={x} y="214" width="30" height="44" />
        ))}
      </g>
      <g fill={`url(#${id}near)`}>
        {/* The Opera House: shells like sails */}
        <rect x="150" y="280" width="420" height="20" />
        {[
          [190, 90, 1],
          [250, 120, 1],
          [320, 150, 1],
          [400, 110, -1],
          [460, 80, -1],
        ].map(([x, h, d]) => (
          <path key={x} d={`M${x} 280 Q${x + d * 10} ${280 - h * 0.6} ${x + d * 52} ${280 - h} Q${x + d * 60} ${280 - h * 0.5} ${x + d * 70} 280 Z`} />
        ))}
        <g style={{ color: "var(--w-near)" }}>
          <Palm x={80} h={80} lean={6} />
        </g>
      </g>
      <g className="w-win">
        <rect x="556" y="108" width="14" height="4" />
      </g>
    </>
  );
}

/** Cairo: the Pyramids of Giza, the Sphinx, the Cairo Tower and minarets. */
export function Cairo({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        <City seed={571} from={600} min={24} max={60} flat={false} />
        {/* Minarets and the citadel dome */}
        {[820, 900, 1240].map((x) => (
          <g key={x}>
            <path d={`M${x - 5} 300 V160 L${x} 138 L${x + 5} 160 V300 Z`} />
            <rect x={x - 8} y="196" width="16" height="3" />
          </g>
        ))}
        <path d="M840 300 V246 A46 44 0 0 1 880 246 V300 Z" />
        <path d="M836 246 A24 30 0 0 1 884 246 Z" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* The Cairo Tower: a lotus-shaped lattice tower */}
        <path d="M1100 300 L1106 110 H1116 L1122 300 Z" />
        <path d="M1098 112 C1100 96 1104 88 1111 84 C1118 88 1122 96 1124 112 Z" />
        <rect x="1110" y="64" width="2" height="22" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* The three Pyramids of Giza */}
        <path d="M40 300 L230 120 L420 300 Z" />
        <path d="M330 300 L480 154 L630 300 Z" />
        <path d="M600 300 L680 222 L760 300 Z" />
        {/* The Great Sphinx */}
        <path d="M470 300 V284 H560 C566 276 570 268 572 258 C576 248 586 246 590 256 C592 266 590 276 588 284 V300 Z" />
        <g style={{ color: "var(--w-near)" }}>
          <Palm x={980} h={84} lean={-8} />
          <Palm x={1360} h={96} lean={10} />
        </g>
      </g>
      <g className="w-win">
        <rect x="1104" y="100" width="14" height="4" />
      </g>
    </>
  );
}

/** Rome: the Colosseum, the dome of St Peter's Basilica, umbrella pines and terracotta roofs. */
export function Rome({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.88">
        <City seed={581} min={26} max={56} flat={false} />
        {/* St Peter's Basilica: the great dome with its lantern */}
        <rect x="1040" y="240" width="200" height="60" />
        <rect x="1100" y="212" width="80" height="30" />
        <path d="M1100 212 C1100 160 1120 140 1140 136 C1160 140 1180 160 1180 212 Z" />
        <rect x="1134" y="118" width="12" height="20" />
        <path d="M1134 118 L1140 108 L1146 118 Z" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* The Vittoriano's long colonnade */}
        <rect x="140" y="236" width="230" height="64" />
        {Array.from({ length: 14 }, (_, k) => (
          <rect key={k} x={146 + k * 16} y="214" width="6" height="24" />
        ))}
        <rect x="140" y="210" width="230" height="6" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* The Colosseum: tiers of arches, the taller ruined side to the left */}
        <path d="M560 300 V168 L600 160 L700 156 L800 168 L860 190 V300 Z" />
        <g fill="var(--w-haze, #000)" opacity="0.35">
          {[0, 1, 2].map((row) =>
            Array.from({ length: 11 }, (_, k) => (
              <path key={`${row}-${k}`} d={`M${574 + k * 26} ${296 - row * 40} v-20 a8 9 0 0 1 16 0 v20 Z`} />
            )),
          )}
        </g>
        {/* Umbrella pines */}
        {[440, 940, 1320].map((x) => (
          <g key={x}>
            <rect x={x - 3} y="220" width="6" height="80" />
            <ellipse cx={x} cy="216" rx="46" ry="16" />
          </g>
        ))}
      </g>
      <g className="w-win">
        <rect x="1136" y="124" width="8" height="5" />
      </g>
    </>
  );
}
